const prisma = require("../database/prisma");
const { randomUUID } = require("crypto");
const { hashSnapshot } = require("../ledger-prototype/fundingProvenanceHash");

class FieldEventProvenanceError extends Error {
  constructor(message, statusCode = 400, code = "INVALID_FIELD_EVENT_PROVENANCE") {
    super(message);
    this.name = "FieldEventProvenanceError";
    this.statusCode = statusCode;
    this.code = code;
  }
}

function amountText(value, field) {
  if (value && typeof value.toFixed === "function") return value.toFixed(2);
  const text = String(value ?? "");
  if (!/^\d+(?:\.\d{1,2})?$/.test(text)) {
    throw new FieldEventProvenanceError(`Financial provenance has an invalid ${field}`);
  }
  const [whole, fraction = ""] = text.split(".");
  return `${whole}.${fraction.padEnd(2, "0")}`;
}

function amountCents(value, field) {
  const text = String(value ?? "");
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(text);
  if (!match) throw new FieldEventProvenanceError(`Financial provenance has an invalid ${field}`);
  return BigInt(match[1]) * 100n + BigInt((match[2] || "").padEnd(2, "0") || "0");
}

function requiredString(value, field) {
  if (typeof value !== "string" || value.trim() === "") {
    throw new FieldEventProvenanceError(`Financial provenance is missing ${field}`);
  }
  return value;
}

async function resolveProcessedSimulatedDisbursement({ disbursementScheduleId, organisationId } = {}) {
  if (typeof disbursementScheduleId !== "string" || disbursementScheduleId.trim() === "") {
    throw new FieldEventProvenanceError("A disbursement schedule selector is required");
  }
  if (typeof organisationId !== "string" || organisationId.trim() === "") {
    throw new FieldEventProvenanceError("Authenticated organisation context is required", 403, "FIELD_EVENT_FORBIDDEN");
  }

  const schedule = await prisma.disbursementSchedule.findUnique({
    where: { id: disbursementScheduleId },
    include: {
      transfer: {
        include: {
          source: {
            include: {
              originAllocation: {
                include: { contribution: true, fundPool: true },
              },
            },
          },
        },
      },
    },
  });

  const transfer = schedule?.transfer;
  const source = transfer?.source;
  const allocation = source?.originAllocation;
  const contribution = allocation?.contribution;
  if (!schedule || !transfer || !source || !allocation || !contribution) {
    throw new FieldEventProvenanceError("No complete financial lineage exists for that disbursement", 404, "FIELD_EVENT_PROVENANCE_NOT_FOUND");
  }

  if (schedule.status !== "PROCESSED" || schedule.processedAt == null || schedule.isSimulated !== true) {
    throw new FieldEventProvenanceError("Only a processed simulated disbursement can be linked", 409, "FIELD_EVENT_PROVENANCE_INELIGIBLE");
  }
  if (transfer.status !== "RELEASED" || transfer.isSimulated !== true || source.isSimulated !== true || contribution.isSimulated !== true) {
    throw new FieldEventProvenanceError("The disbursement financial lineage is not fully simulated and released", 409, "FIELD_EVENT_PROVENANCE_INELIGIBLE");
  }
  if (source.organisationId !== organisationId) {
    throw new FieldEventProvenanceError("Disbursement is outside the authenticated organisation", 403, "FIELD_EVENT_FORBIDDEN");
  }
  if (source.originAllocationId !== allocation.id || allocation.contributionId !== contribution.id || transfer.sourceId !== source.id || schedule.transferId !== transfer.id) {
    throw new FieldEventProvenanceError("Financial provenance relations do not match", 409, "FIELD_EVENT_PROVENANCE_MISMATCH");
  }

  const transferAmount = amountText(transfer.amount, "transfer amount");
  const disbursementAmount = amountText(schedule.amount, "disbursement amount");
  const allocationAmount = amountText(allocation.amount, "allocation amount");
  const transferAmountDecimal = transfer.amount;
  const disbursementMatches = typeof transferAmountDecimal?.eq === "function"
    ? transferAmountDecimal.eq(schedule.amount)
    : transferAmount === disbursementAmount;
  const allocationCoversTransfer = amountCents(allocation.amount, "allocation amount") >=
    amountCents(transfer.amount, "transfer amount");
  if (!disbursementMatches || !allocationCoversTransfer ||
      transfer.currency !== source.currency || contribution.currency !== transfer.currency) {
    throw new FieldEventProvenanceError("Disbursement amounts do not match their financial lineage", 409, "FIELD_EVENT_PROVENANCE_MISMATCH");
  }
  if (typeof contribution.referenceCode !== "string" || contribution.referenceCode.trim() === "") {
    throw new FieldEventProvenanceError("Contribution payment reference is unavailable", 409, "FIELD_EVENT_PROVENANCE_MISMATCH");
  }

  const validatedAt = new Date().toISOString();
  const snapshot = {
    version: 1,
    organisationId,
    contributionId: requiredString(contribution.id, "contribution ID"),
    paymentReferenceCode: contribution.referenceCode,
    contributionSource: requiredString(contribution.source, "contribution source"),
    contributionPurpose: requiredString(contribution.purpose, "contribution purpose"),
    contributionAmount: amountText(contribution.totalAmount, "contribution amount"),
    allocationId: requiredString(allocation.id, "allocation ID"),
    fundPoolId: requiredString(allocation.fundPoolId, "fund pool ID"),
    fundPoolName: requiredString(allocation.fundPool?.name, "fund pool name"),
    allocationAmount,
    fundingSourceId: requiredString(source.id, "funding source ID"),
    transferId: requiredString(transfer.id, "transfer ID"),
    transferAmount,
    disbursementScheduleId: requiredString(schedule.id, "disbursement schedule ID"),
    disbursementAmount,
    currency: requiredString(transfer.currency, "currency"),
    processedAt: new Date(schedule.processedAt).toISOString(),
    validatedAt,
  };

  const provenanceReference = randomUUID();
  return {
    provenanceReference,
    snapshot,
    provenanceHash: hashSnapshot(snapshot),
  };
}

module.exports = {
  FieldEventProvenanceError,
  resolveProcessedSimulatedDisbursement,
  hashSnapshot,
};
