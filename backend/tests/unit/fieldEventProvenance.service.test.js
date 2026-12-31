jest.mock("../../src/database/prisma", () => ({
  disbursementSchedule: { findUnique: jest.fn() },
}));

const prisma = require("../../src/database/prisma");
const { Prisma } = require("@prisma/client");
const {
  resolveProcessedSimulatedDisbursement,
} = require("../../src/services/fieldEventProvenance.service");

const organisationId = "10000000-0000-4000-8000-000000000001";
const scheduleId = "20000000-0000-4000-8000-000000000001";

function merge(base, override) {
  if (!override || typeof override !== "object" || Array.isArray(override)) return override;
  const result = { ...base };
  for (const [key, value] of Object.entries(override)) {
    result[key] = value && typeof value === "object" && !Array.isArray(value)
      ? merge(base?.[key] || {}, value)
      : value;
  }
  return result;
}

function eligibleChain(overrides = {}) {
  const chain = {
    id: scheduleId,
    transferId: "30000000-0000-4000-8000-000000000001",
    status: "PROCESSED",
    isSimulated: true,
    amount: new Prisma.Decimal("4000.00"),
    processedAt: new Date("2026-12-31T10:00:00.000Z"),
    transfer: {
      id: "30000000-0000-4000-8000-000000000001",
      sourceId: "40000000-0000-4000-8000-000000000001",
      status: "RELEASED",
      isSimulated: true,
      amount: new Prisma.Decimal("4000.00"),
      currency: "INR",
      source: {
        id: "40000000-0000-4000-8000-000000000001",
        organisationId,
        originAllocationId: "50000000-0000-4000-8000-000000000001",
        isSimulated: true,
        currency: "INR",
        originAllocation: {
          id: "50000000-0000-4000-8000-000000000001",
          contributionId: "60000000-0000-4000-8000-000000000001",
          fundPoolId: "70000000-0000-4000-8000-000000000001",
          amount: new Prisma.Decimal("4000.00"),
          fundPool: { name: "FOOD" },
          contribution: {
            id: "60000000-0000-4000-8000-000000000001",
            referenceCode: "PAY-SYNTHETIC-001",
            source: "DOMESTIC_DONATION",
            purpose: "GENERAL",
            totalAmount: new Prisma.Decimal("10000.00"),
            currency: "INR",
            isSimulated: true,
          },
        },
      },
    },
  };
  return merge(chain, overrides);
}

describe("field-event financial provenance resolution", () => {
  beforeEach(() => jest.clearAllMocks());

  test("resolves and hashes the complete server-loaded simulated financial chain", async () => {
    prisma.disbursementSchedule.findUnique.mockResolvedValue(eligibleChain());

    const result = await resolveProcessedSimulatedDisbursement({
      disbursementScheduleId: scheduleId,
      organisationId,
    });

    expect(prisma.disbursementSchedule.findUnique).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: scheduleId },
      include: { transfer: expect.any(Object) },
    }));
    expect(result.provenanceReference).toMatch(/^[0-9a-f-]{36}$/i);
    expect(result.provenanceHash).toMatch(/^[0-9a-f]{64}$/);
    expect(result.snapshot).toMatchObject({
      organisationId,
      paymentReferenceCode: "PAY-SYNTHETIC-001",
      allocationId: "50000000-0000-4000-8000-000000000001",
      fundingSourceId: "40000000-0000-4000-8000-000000000001",
      transferId: "30000000-0000-4000-8000-000000000001",
      disbursementScheduleId: scheduleId,
      fundPoolName: "FOOD",
    });
  });

  test.each([
    ["pending schedule", { status: "SCHEDULED" }],
    ["ordinary schedule", { isSimulated: false }],
    ["foreign organisation", { transfer: { source: { organisationId: "another-org" } } }],
    ["missing transfer lineage", { transfer: null }],
  ])("rejects an ineligible %s", async (_label, overrides) => {
    prisma.disbursementSchedule.findUnique.mockResolvedValue(eligibleChain(overrides));

    await expect(resolveProcessedSimulatedDisbursement({
      disbursementScheduleId: scheduleId,
      organisationId,
    })).rejects.toMatchObject({ statusCode: expect.any(Number) });
  });

  test("rejects a transfer, source, or contribution that is not simulated", async () => {
    for (const chain of [
      eligibleChain({ transfer: { isSimulated: false } }),
      eligibleChain({ transfer: { source: { isSimulated: false } } }),
      eligibleChain({ transfer: { source: { originAllocation: { contribution: { isSimulated: false } } } } }),
    ]) {
      prisma.disbursementSchedule.findUnique.mockResolvedValueOnce(chain);
      await expect(resolveProcessedSimulatedDisbursement({
        disbursementScheduleId: scheduleId,
        organisationId,
      })).rejects.toMatchObject({ code: "FIELD_EVENT_PROVENANCE_INELIGIBLE" });
    }
  });

  test("rejects a schedule amount that differs from the transfer amount", async () => {
    prisma.disbursementSchedule.findUnique.mockResolvedValue({
      ...eligibleChain(),
      amount: new Prisma.Decimal("3999.00"),
    });

    await expect(resolveProcessedSimulatedDisbursement({
      disbursementScheduleId: scheduleId,
      organisationId,
    })).rejects.toMatchObject({ code: "FIELD_EVENT_PROVENANCE_MISMATCH" });
  });
});
