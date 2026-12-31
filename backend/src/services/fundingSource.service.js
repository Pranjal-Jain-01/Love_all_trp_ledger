const prisma = require("../database/prisma");
const { mapFundPoolName } = require("../utils/fundPools");

const UUID_REGEX = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
const SOURCE_TYPE_BY_CONTRIBUTION_SOURCE = new Map([
  ["DOMESTIC_DONATION", "DOMESTIC_DONATION"],
  ["DOMESTIC_INDIVIDUAL", "DOMESTIC_DONATION"],
  ["CORPORATE_CSR", "CORPORATE_CSR"],
  ["FOREIGN_CONTRIBUTION", "FOREIGN_CONTRIBUTION"],
]);

class FundingSourceError extends Error {
  constructor(message, statusCode = 400, code = "INVALID_FUNDING_SOURCE") {
    super(message);
    this.name = "FundingSourceError";
    this.statusCode = statusCode;
    this.code = code;
  }
}

function amountToCents(value, label) {
  const match = /^(\d{1,12})(?:\.(\d{1,2}))?$/.exec(String(value));
  if (!match) throw new FundingSourceError(`${label} must be a valid amount with at most 2 decimal places`);
  const cents = BigInt(match[1]) * 100n + BigInt((match[2] || "").padEnd(2, "0") || "0");
  if (cents <= 0n) throw new FundingSourceError(`${label} must be greater than zero`);
  return cents;
}

function centsToAmount(cents) {
  return `${cents / 100n}.${String(cents % 100n).padStart(2, "0")}`;
}

function isAllocationUniqueViolation(error) {
  if (error?.code !== "P2002") return false;
  const target = error.meta?.target;
  const fields = Array.isArray(target) ? target : [target];
  return fields.some((field) => String(field || "").toLowerCase().includes("originallocation"));
}

async function createFundingSourceFromAllocation({ allocationId, userId } = {}) {
  if (typeof allocationId !== "string" || !UUID_REGEX.test(allocationId) ||
      typeof userId !== "string" || !UUID_REGEX.test(userId)) {
    throw new FundingSourceError("A valid allocation and authenticated user are required");
  }

  try {
    return await prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          organisationId: true,
          organisationRole: true,
          organisationMembershipStatus: true,
        },
      });
      if (!user || user.organisationRole !== "ORG_ADMIN" || user.organisationMembershipStatus !== "ACTIVE" || !user.organisationId) {
        throw new FundingSourceError("An active organisation administrator is required", 403, "FUNDING_SOURCE_FORBIDDEN");
      }

      const membership = await tx.organisationMembership.findUnique({
        where: { userId_organisationId: { userId, organisationId: user.organisationId } },
        select: { role: true, isActive: true },
      });
      if (!membership || membership.role !== "ORG_ADMIN" || !membership.isActive) {
        throw new FundingSourceError("An active organisation administrator is required", 403, "FUNDING_SOURCE_FORBIDDEN");
      }

      const organisation = await tx.organisation.findUnique({
        where: { id: user.organisationId },
        select: { id: true, status: true },
      });
      if (!organisation || organisation.status !== "ACTIVE") {
        throw new FundingSourceError("The authenticated organisation is not active", 403, "FUNDING_SOURCE_FORBIDDEN");
      }

      const allocation = await tx.contributionAllocation.findUnique({
        where: { id: allocationId },
        include: {
          contribution: { select: { id: true, referenceCode: true, source: true, totalAmount: true, currency: true, isSimulated: true } },
          fundPool: { select: { name: true } },
        },
      });
      if (!allocation) {
        throw new FundingSourceError("Contribution allocation not found", 404, "ALLOCATION_NOT_FOUND");
      }

      const sourceType = SOURCE_TYPE_BY_CONTRIBUTION_SOURCE.get(
        String(allocation.contribution.source || "").trim().toUpperCase()
      );
      const purpose = mapFundPoolName(allocation.fundPool?.name);
      if (!sourceType || !purpose) {
        throw new FundingSourceError("Contribution source or fund pool is not supported for transfer funding");
      }
      if (!/^[A-Z]{3}$/.test(allocation.contribution.currency)) {
        throw new FundingSourceError("Contribution currency is invalid");
      }

      const allocationCents = amountToCents(allocation.amount, "Allocation amount");
      const contributionCents = amountToCents(allocation.contribution.totalAmount, "Contribution amount");
      if (allocationCents > contributionCents) {
        throw new FundingSourceError("Allocation amount cannot exceed its contribution amount");
      }

      const allocationTotal = await tx.contributionAllocation.aggregate({
        where: { contributionId: allocation.contributionId },
        _sum: { amount: true },
      });
      if (amountToCents(allocationTotal._sum.amount, "Contribution allocation total") !== contributionCents) {
        throw new FundingSourceError("Contribution allocations do not reconcile with the contribution amount");
      }

      const existing = await tx.fundingSource.findUnique({ where: { originAllocationId: allocation.id } });
      if (existing) {
        throw new FundingSourceError("This contribution allocation already has a funding source", 409, "ALLOCATION_ALREADY_FUNDED");
      }

      return tx.fundingSource.create({
        data: {
          name: `Contribution ${allocation.contribution.referenceCode} - ${purpose}`,
          sourceType,
          allowedPurposes: [purpose],
          availableBalance: centsToAmount(allocationCents),
          currency: allocation.contribution.currency,
          isActive: true,
          isSimulated: allocation.contribution.isSimulated,
          organisationId: user.organisationId,
          originAllocationId: allocation.id,
        },
      });
    });
  } catch (error) {
    if (error instanceof FundingSourceError) throw error;
    if (isAllocationUniqueViolation(error)) {
      throw new FundingSourceError("This contribution allocation already has a funding source", 409, "ALLOCATION_ALREADY_FUNDED");
    }
    throw error;
  }
}

module.exports = { createFundingSourceFromAllocation, FundingSourceError };
