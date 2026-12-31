jest.mock("../../src/database/prisma.js", () => ({
  $transaction: jest.fn(),
}));

const prisma = require("../../src/database/prisma.js");
const { createContribution } = require("../../src/services/contribution.service.js");

const POOL_IDS = {
  food: "50000000-0000-4000-8000-000000000001",
  education: "50000000-0000-4000-8000-000000000002",
  operations: "50000000-0000-4000-8000-000000000005",
  unknown: "50000000-0000-4000-8000-000000000099",
};

const validInput = {
  referenceCode: " TASK5-CONTRIBUTION-001 ",
  source: "SYNTHETIC_DEMO",
  purpose: "GENERAL",
  totalAmount: "100.00",
  currency: "USD",
  isSimulated: true,
  allocations: [
    { fundPoolId: POOL_IDS.food, amount: "70.00" },
    { fundPoolId: POOL_IDS.education, amount: "30.00" },
    { fundPoolId: POOL_IDS.operations, amount: "0.00" },
  ],
};

function setupTransaction({ existingContribution = null, existingPoolIds = null } = {}) {
  const poolIds = existingPoolIds || validInput.allocations.map((allocation) => allocation.fundPoolId);
  const tx = {
    contribution: {
      findUnique: jest.fn().mockResolvedValue(existingContribution),
      create: jest.fn(async ({ data }) => ({ id: "contribution-1", ...data })),
    },
    fundPool: {
      findMany: jest.fn().mockResolvedValue(poolIds.map((id) => ({ id }))),
    },
  };
  prisma.$transaction.mockImplementation(async (callback) => callback(tx));
  return tx;
}

beforeEach(() => jest.clearAllMocks());

describe("createContribution validation", () => {
  test("creates a contribution and reconciled allocations atomically as non-simulated", async () => {
    const tx = setupTransaction();

    const created = await createContribution(validInput);

    expect(prisma.$transaction).toHaveBeenCalledTimes(1);
    expect(tx.contribution.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({
        referenceCode: "TASK5-CONTRIBUTION-001",
        totalAmount: "100.00",
        currency: "INR",
        isSimulated: false,
        allocations: {
          create: [
            { fundPoolId: POOL_IDS.food, amount: "70.00" },
            { fundPoolId: POOL_IDS.education, amount: "30.00" },
            { fundPoolId: POOL_IDS.operations, amount: "0.00" },
          ],
        },
      }),
    }));
    expect(created.isSimulated).toBe(false);
  });

  test.each([
    ["greater", "100.01"],
    ["less", "99.99"],
  ])("rejects an allocation total %s than the contribution amount", async (_label, foodAmount) => {
    setupTransaction();
    await expect(createContribution({
      ...validInput,
      allocations: [
        { fundPoolId: POOL_IDS.food, amount: foodAmount },
        { fundPoolId: POOL_IDS.education, amount: "0.00" },
        { fundPoolId: POOL_IDS.operations, amount: "0.00" },
      ],
    })).rejects.toMatchObject({ statusCode: 400, message: "Allocation total must exactly match the contribution amount" });
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  test.each(["0", "0.00", "-1.00", "-0.01"]) (
    "rejects non-positive contribution amount %s",
    async (totalAmount) => {
      await expect(createContribution({ ...validInput, totalAmount })).rejects.toMatchObject({ statusCode: 400 });
      expect(prisma.$transaction).not.toHaveBeenCalled();
    }
  );

  test("rejects a negative allocation amount", async () => {
    await expect(createContribution({
      ...validInput,
      allocations: [
        { fundPoolId: POOL_IDS.food, amount: "100.01" },
        { fundPoolId: POOL_IDS.education, amount: "-0.01" },
      ],
    })).rejects.toMatchObject({ statusCode: 400 });
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  test("rejects allocations that reference an unknown fund pool", async () => {
    const tx = setupTransaction({ existingPoolIds: [POOL_IDS.food, POOL_IDS.education] });

    await expect(createContribution(validInput)).rejects.toMatchObject({
      statusCode: 400,
      code: "UNKNOWN_FUND_POOL",
    });
    expect(tx.contribution.create).not.toHaveBeenCalled();
  });

  test("rejects a malformed fund pool identifier before querying Prisma", async () => {
    await expect(createContribution({
      ...validInput,
      allocations: [{ fundPoolId: "not-a-uuid", amount: "100.00" }],
    })).rejects.toMatchObject({ statusCode: 400 });
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  test("returns a clear conflict for a duplicate contribution reference", async () => {
    const tx = setupTransaction({ existingContribution: { id: "existing-contribution" } });

    await expect(createContribution(validInput)).rejects.toMatchObject({
      statusCode: 409,
      code: "DUPLICATE_CONTRIBUTION_REFERENCE",
    });
    expect(tx.contribution.create).not.toHaveBeenCalled();
  });

  test("translates a concurrent unique reference conflict to the same clear error", async () => {
    setupTransaction();
    prisma.$transaction.mockRejectedValueOnce(Object.assign(new Error("unique conflict"), {
      code: "P2002",
      meta: { target: ["reference_code"] },
    }));

    await expect(createContribution(validInput)).rejects.toMatchObject({
      statusCode: 409,
      code: "DUPLICATE_CONTRIBUTION_REFERENCE",
    });
  });
});
