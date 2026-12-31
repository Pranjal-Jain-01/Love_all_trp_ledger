jest.mock("../../src/database/prisma.js", () => ({ $transaction: jest.fn() }));

const { Prisma } = require("@prisma/client");
const prisma = require("../../src/database/prisma.js");
const demo = require("../fixtures/demo-scenario.json");
const { syntheticUpsertArgs } = require("../../prisma/seedHelpers");
const { validateAndReleaseTransfer } = require("../../src/services/transfer.service.js");
const demoActor = { userId: "demo-admin-1", organisationId: "demo-org-1" };

function cents(value) {
  const [whole, fraction = ""] = String(value).split(".");
  return BigInt(whole) * 100n + BigInt(fraction.padEnd(2, "0"));
}

function setupTransfer(scenario) {
  const source = demo.fundingSources.find((item) => item.id === scenario.input.sourceId);
  const partner = demo.partners.find((item) => item.id === scenario.input.partnerId);
  const createdTransfer = { id: scenario.id };
  let transferRecord;
  let disbursementRecord;
  const tx = {
    user: {
      findUnique: jest.fn().mockResolvedValue({
        id: demoActor.userId,
        organisationId: demoActor.organisationId,
        organisationRole: "ORG_ADMIN",
        organisationMembershipStatus: "ACTIVE",
      }),
    },
    organisationMembership: {
      findUnique: jest.fn().mockResolvedValue({ role: "ORG_ADMIN", isActive: true }),
    },
    organisation: {
      findUnique: jest.fn().mockResolvedValue({ id: demoActor.organisationId, status: "ACTIVE" }),
    },
    fundingSource: {
      findUnique: jest.fn().mockResolvedValue({
        ...source,
        availableBalance: new Prisma.Decimal(source.availableBalance),
        organisationId: demoActor.organisationId,
        isSimulated: scenario.simulated,
      }),
      updateMany: jest.fn().mockResolvedValue({ count: 1 }),
    },
    partner: { findUnique: jest.fn().mockResolvedValue(partner) },
    transfer: {
      create: jest.fn(async ({ data }) => {
        transferRecord = { ...createdTransfer, ...data };
        return transferRecord;
      }),
      update: jest.fn(async ({ data }) => {
        transferRecord = { ...transferRecord, ...data };
        return transferRecord;
      }),
    },
    disbursementSchedule: {
      create: jest.fn(async ({ data }) => {
        disbursementRecord = { id: `disbursement-${scenario.id}`, ...data };
        return disbursementRecord;
      }),
      findUnique: jest.fn(async () => ({ id: disbursementRecord?.id, transfer: { status: transferRecord?.status } })),
      update: jest.fn(async ({ data }) => {
        disbursementRecord = { ...disbursementRecord, ...data };
        return disbursementRecord;
      }),
    },
  };
  prisma.$transaction.mockImplementation(async (callback) => callback(tx));
  return tx;
}

beforeEach(() => jest.clearAllMocks());

describe("Task 5 simulated demo scenario", () => {
  test("fixture contribution is explicitly simulated and allocations match all five pools", () => {
    expect(demo.label).toBe("SIMULATED TASK 5 DEMO");
    expect(demo.contribution).toMatchObject({
      referenceCode: "PAY-DEMO-001",
      totalAmount: "10000.00",
      isSimulated: true,
    });
    expect(demo.transferScenarios.every((scenario) => scenario.simulated)).toBe(true);
    expect(demo.fieldEvents.every((event) => event.simulated)).toBe(true);
    expect(demo.allocations.every((row) => row.contributionId === demo.contribution.id)).toBe(true);
    const amountsByPool = Object.fromEntries(demo.allocations.map((row) => [
      demo.fundPools.find((pool) => pool.id === row.fundPoolId)?.name,
      row.amount,
    ]));
    expect(amountsByPool).toEqual({
      FOOD: "4000.00",
      EDUCATION: "3000.00",
      HEALTHCARE: "2000.00",
      BIO_DIVERSITY: "1000.00",
      OPERATIONS: "0.00",
    });
    expect(demo.allocations.reduce((sum, row) => sum + cents(row.amount), 0n))
      .toBe(cents(demo.contribution.totalAmount));

    const safeUpsert = syntheticUpsertArgs(
      { id: demo.contribution.id },
      demo.contribution,
    );
    expect(safeUpsert.update).toEqual({});
    expect(safeUpsert.create.isSimulated).toBe(true);
  });

  test("releases the valid transfer to the verified and eligible demo partner", async () => {
    const scenario = demo.transferScenarios.find((item) => item.id === "TRF-DEMO-001");
    const tx = setupTransfer(scenario);

    const result = await validateAndReleaseTransfer(scenario.input, demoActor);

    expect(result).toMatchObject({ accepted: true, status: scenario.expectedStatus, errors: [] });
    expect(result.transfer.id).toBe(scenario.id);
    expect(tx.fundingSource.updateMany).toHaveBeenCalledTimes(1);
    // The transfer marker follows its server-derived funding source marker.
    expect(tx.transfer.create.mock.calls[0][0].data.isSimulated).toBe(true);
    expect(result.disbursement).toMatchObject({ status: "PROCESSED", isSimulated: true });
  });

  test("rejects a pending-registration partner without deducting the demo source balance", async () => {
    const scenario = demo.transferScenarios.find((item) => item.id === "TRF-DEMO-002");
    const tx = setupTransfer(scenario);

    const result = await validateAndReleaseTransfer(scenario.input, demoActor);

    expect(result).toMatchObject({ accepted: false, status: scenario.expectedStatus });
    expect(result.errors).toContain("Partner registration is not verified");
    expect(tx.fundingSource.updateMany).not.toHaveBeenCalled();
    expect(result.transfer.status).toBe("REJECTED");
  });

  test("rejects the foreign-contribution onward transfer without deducting funds", async () => {
    const scenario = demo.transferScenarios.find((item) => item.id === "TRF-DEMO-003");
    const tx = setupTransfer(scenario);

    const result = await validateAndReleaseTransfer(scenario.input, demoActor);

    expect(result).toMatchObject({ accepted: false, status: scenario.expectedStatus });
    expect(result.errors).toContain("Foreign-contribution onward transfers are prohibited");
    expect(tx.fundingSource.updateMany).not.toHaveBeenCalled();
    expect(result.transfer.status).toBe("REJECTED");
  });
});
