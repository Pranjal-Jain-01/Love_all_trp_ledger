jest.mock("../../src/database/prisma", () => ({
  $transaction: jest.fn(),
  activityEvent: { create: jest.fn() },
  contribution: { create: jest.fn(), update: jest.fn(), findMany: jest.fn(), count: jest.fn() },
  contributionAllocation: { deleteMany: jest.fn(), createMany: jest.fn() },
  disbursementSchedule: { create: jest.fn() },
  fundingSource: {},
  organisation: { findUnique: jest.fn() },
  partner: {},
  programme: { findFirst: jest.fn() },
  programmeAssignment: { findFirst: jest.fn() },
  transfer: {},
  user: { findUnique: jest.fn() },
}));

const prisma = require("../../src/database/prisma");
const activityService = require("../../src/services/activity.service");
const contributionService = require("../../src/services/contribution.service");
const disbursementService = require("../../src/services/disbursement.service");
const { validateAndReleaseTransfer } = require("../../src/services/transfer.service");
const { syntheticUpsertArgs, nonSimulatedUpsertArgs } = require("../../prisma/seedHelpers");

const ORG_ID = "10000000-0000-4000-8000-000000000001";
const USER_ID = "20000000-0000-4000-8000-000000000001";
const PROGRAMME_ID = "30000000-0000-4000-8000-000000000001";

beforeEach(() => {
  jest.clearAllMocks();
});

describe("server-owned simulation markers", () => {
  test("ordinary contribution creation is non-simulated and ignores a client marker", async () => {
    const poolId = "50000000-0000-4000-8000-000000000099";
    const tx = {
      contribution: {
        findUnique: jest.fn().mockResolvedValue(null),
        create: jest.fn(async ({ data }) => data),
      },
      fundPool: { findMany: jest.fn().mockResolvedValue([{ id: poolId, name: "FOOD" }]) },
    };
    prisma.$transaction.mockImplementation((callback) => callback(tx));

    const created = await contributionService.createContribution({
      referenceCode: "TEST-CONTRIBUTION",
      source: "DOMESTIC_INDIVIDUAL",
      purpose: "FOOD",
      totalAmount: "12.00",
      isSimulated: true,
      allocations: [{ fundPoolId: poolId, amount: "12.00", isSimulated: true }],
    });

    expect(created.isSimulated).toBe(false);
    expect(created.allocations.create).toEqual([{ fundPoolId: poolId, amount: "12.00" }]);
    expect(created.allocations.create[0]).not.toHaveProperty("isSimulated");
  });

  test("contribution updates cannot change simulation status from a request body", async () => {
    const poolId = "50000000-0000-4000-8000-000000000099";
    const tx = {
      contribution: {
        findUnique: jest.fn().mockResolvedValue({
          id: "contribution-test",
          referenceCode: "TEST-CONTRIBUTION",
          source: "DOMESTIC_DONATION",
          purpose: "FOOD",
          totalAmount: { toString: () => "12.00" },
          allocations: [{ fundPoolId: poolId, amount: { toString: () => "12.00" } }],
        }),
        update: jest.fn(async ({ data }) => data),
      },
      fundPool: { findMany: jest.fn().mockResolvedValue([{ id: poolId, name: "FOOD" }]) },
      contributionAllocation: { deleteMany: jest.fn(), createMany: jest.fn() },
    };
    prisma.$transaction.mockImplementation((callback) => callback(tx));

    const updateData = await contributionService.updateContribution("contribution-test", {
      isSimulated: true,
      totalAmount: "12.00",
    });

    expect(updateData).not.toHaveProperty("isSimulated");
    expect(tx.contribution.update).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ totalAmount: "12.00" }),
    }));
  });

  test("ordinary activity creation paths force false and ignore client markers", async () => {
    prisma.organisation.findUnique.mockResolvedValue({ id: ORG_ID });
    prisma.programme.findFirst.mockResolvedValue({ id: PROGRAMME_ID, organisationId: ORG_ID });
    prisma.user.findUnique.mockResolvedValue({
      organisationId: ORG_ID,
      organisationRole: "ORG_ADMIN",
      organisationMembershipStatus: "ACTIVE",
    });
    prisma.programmeAssignment.findFirst.mockResolvedValue({
      programme: { organisationId: ORG_ID, isActive: true },
    });
    prisma.activityEvent.create.mockImplementation(async ({ data }) => data);

    const base = {
      programmeId: PROGRAMME_ID,
      jobCode: "SIM-MARKER-TEST",
      activityKind: "EDUCATION",
      occurredAt: "2026-12-28T00:00:00.000Z",
      description: "Synthetic unit-test activity",
      isSimulated: true,
    };

    const adminActivity = await activityService.createActivity(ORG_ID, USER_ID, base);
    expect(adminActivity.isSimulated).toBe(false);

    prisma.user.findUnique.mockResolvedValueOnce({
      organisationId: ORG_ID,
      organisationRole: "FIELD_WORKER",
      organisationMembershipStatus: "ACTIVE",
    });
    const fieldActivity = await activityService.recordActivity(USER_ID, PROGRAMME_ID, base);
    expect(fieldActivity.isSimulated).toBe(false);

    const tx = {
      programme: { findFirst: jest.fn().mockResolvedValue({ id: PROGRAMME_ID }) },
      activityEvent: { create: jest.fn(async ({ data }) => data) },
    };
    prisma.$transaction.mockImplementation((callback) => callback(tx));
    const [bulkActivity] = await activityService.bulkCreateActivities(USER_ID, ORG_ID, [base]);
    expect(bulkActivity.isSimulated).toBe(false);
  });

  test("ordinary transfer creation is non-simulated and ignores a client marker", async () => {
    const actor = { userId: USER_ID, organisationId: ORG_ID };
    const tx = {
      user: {
        findUnique: jest.fn().mockResolvedValue({
          id: actor.userId,
          organisationId: actor.organisationId,
          organisationRole: "ORG_ADMIN",
          organisationMembershipStatus: "ACTIVE",
        }),
      },
      organisationMembership: { findUnique: jest.fn().mockResolvedValue({ role: "ORG_ADMIN", isActive: true }) },
      organisation: { findUnique: jest.fn().mockResolvedValue({ id: ORG_ID, status: "ACTIVE" }) },
      fundingSource: {
        findUnique: jest.fn().mockResolvedValue({
          id: "source-test",
          organisationId: ORG_ID,
          isActive: true,
          sourceType: "DOMESTIC_DONATION",
          allowedPurposes: ["FOOD"],
          availableBalance: 100,
          currency: "INR",
        }),
        updateMany: jest.fn().mockResolvedValue({ count: 1 }),
      },
      partner: {
        findUnique: jest.fn().mockResolvedValue({
          id: "partner-test",
          isActive: true,
          registrationStatus: "VERIFIED",
          eligiblePurposes: ["FOOD"],
        }),
      },
      transfer: {
        create: jest.fn(async ({ data }) => ({ id: "transfer-test", ...data })),
        update: jest.fn(async ({ data }) => ({ id: "transfer-test", ...data })),
      },
      disbursementSchedule: {
        create: jest.fn(async ({ data }) => ({ id: "disbursement-test", ...data })),
        findUnique: jest.fn(async () => ({ id: "disbursement-test", transfer: { status: "RELEASED" } })),
        update: jest.fn(async ({ data }) => ({ id: "disbursement-test", transferId: "transfer-test", ...data })),
      },
    };
    prisma.$transaction.mockImplementation((callback) => callback(tx));

    const result = await validateAndReleaseTransfer({
      sourceId: "source-test",
      partnerId: "partner-test",
      purpose: "FOOD",
      amount: "10.00",
      isSimulated: true,
    }, actor);

    expect(result.accepted).toBe(true);
    expect(tx.transfer.create.mock.calls[0][0].data.isSimulated).toBe(false);
  });

  test.each([false, true])("disbursement creation derives its marker from the linked transfer (%s)", async (isSimulated) => {
    const tx = {
      transfer: {
        findUnique: jest.fn().mockResolvedValue({ id: "transfer-test", status: "RELEASED", isSimulated }),
      },
      disbursementSchedule: {
        create: jest.fn(async ({ data }) => data),
      },
    };
    prisma.$transaction.mockImplementation((callback) => callback(tx));

    const created = await disbursementService.createDisbursement({
      transferId: "transfer-test",
      scheduledDate: "2026-12-28T00:00:00.000Z",
      amount: "8.00",
      isSimulated: !isSimulated,
    });

    expect(created.isSimulated).toBe(isSimulated);
    expect(tx.disbursementSchedule.create.mock.calls[0][0].data).toMatchObject({
      status: "PENDING",
      isSimulated,
    });
  });

  test("trusted synthetic seed upserts mark only create data and preserve existing rows on rerun", () => {
    const args = syntheticUpsertArgs(
      { id: "synthetic-transfer-fixture" },
      { amount: "20.00", relatedSchedule: { amount: "10.00" } }
    );

    expect(args.update).toEqual({});
    expect(args.create).toMatchObject({ isSimulated: true, amount: "20.00" });
    expect(args.create.relatedSchedule).toEqual({ amount: "10.00" });
  });

  test("trusted non-simulated contribution seed upserts remain false and do not reclassify existing rows", () => {
    const args = nonSimulatedUpsertArgs(
      { id: "existing-non-simulated-contribution" },
      { totalAmount: "100.00", allocations: { create: [{ amount: "100.00" }] } }
    );

    expect(args.update).toEqual({});
    expect(args.create.isSimulated).toBe(false);
    expect(args.create.allocations.create).toEqual([{ amount: "100.00" }]);
  });
});

describe("simulated contribution list filtering", () => {
  test("existing non-simulated seed rows stay excluded when simulated records are requested", async () => {
    const seedRows = [
      { referenceCode: "CONT-SEED-NON-SIM-1", isSimulated: false },
      { referenceCode: "CONT-SEED-NON-SIM-2", isSimulated: false },
      { referenceCode: "CONT-SEED-SIM-1", isSimulated: true },
    ];
    prisma.contribution.findMany.mockImplementation(async ({ where }) =>
      seedRows.filter((row) => row.isSimulated === where.isSimulated)
    );
    prisma.contribution.count.mockImplementation(async ({ where }) =>
      seedRows.filter((row) => row.isSimulated === where.isSimulated).length
    );

    const result = await contributionService.listContributions({ isSimulated: true });

    expect(prisma.contribution.findMany.mock.calls[0][0].where).toEqual({ isSimulated: true });
    expect(result.data.map((row) => row.referenceCode)).toEqual(["CONT-SEED-SIM-1"]);
    expect(result.pagination.total).toBe(1);
  });
});
