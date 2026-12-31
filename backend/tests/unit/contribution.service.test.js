jest.mock("../../src/database/prisma.js", () => ({
  $transaction: jest.fn(),
}));

const prisma = require("../../src/database/prisma.js");
const demo = require("../fixtures/demo-scenario.json");
const {
  createContribution,
  createSimulatedContribution,
  updateContribution,
} = require("../../src/services/contribution.service.js");

const POOL_IDS = Object.fromEntries(demo.fundPools.map((pool) => [pool.name, pool.id]));
const validInput = {
  referenceCode: " TASK5-CONTRIBUTION-001 ",
  source: demo.contribution.source,
  purpose: demo.contribution.purpose,
  totalAmount: demo.contribution.totalAmount,
  isSimulated: true,
  allocations: demo.allocations.map((allocation) => ({
    fundPoolId: allocation.fundPoolId,
    amount: allocation.amount,
  })),
};

function setupTransaction({ existingContribution = null, existingPoolIds = null, unsupportedPoolId } = {}) {
  const poolIds = existingPoolIds || validInput.allocations.map((allocation) => allocation.fundPoolId);
  const tx = {
    contribution: {
      findUnique: jest.fn().mockResolvedValue(existingContribution),
      create: jest.fn(async ({ data }) => ({ id: "contribution-1", ...data })),
    },
    fundPool: {
      findMany: jest.fn().mockResolvedValue(poolIds.map((id) => ({
        id,
        name: id === unsupportedPoolId ? "UNSUPPORTED" : demo.fundPools.find((pool) => pool.id === id)?.name,
      }))),
    },
  };
  prisma.$transaction.mockImplementation(async (callback) => callback(tx));
  return tx;
}

beforeEach(() => jest.clearAllMocks());

describe("createContribution validation and persistence", () => {
  test("persists the fictional demo fixture across all five pools, including zero Operations, as simulated", async () => {
    const tx = setupTransaction();

    const created = await createSimulatedContribution(validInput);

    expect(prisma.$transaction).toHaveBeenCalledTimes(1);
    expect(tx.contribution.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({
        referenceCode: "TASK5-CONTRIBUTION-001",
        source: "DOMESTIC_DONATION",
        purpose: "GENERAL",
        totalAmount: "10000.00",
        currency: "INR",
        isSimulated: true,
        allocations: {
          create: demo.allocations.map((allocation) => ({
            fundPoolId: allocation.fundPoolId,
            amount: allocation.amount,
          })),
        },
      }),
    }));
    expect(created.isSimulated).toBe(true);
  });

  test("ordinary creation defaults to non-simulated even when the client supplies a true marker", async () => {
    const tx = setupTransaction();

    const created = await createContribution(validInput);

    expect(tx.contribution.create.mock.calls[0][0].data.isSimulated).toBe(false);
    expect(created.isSimulated).toBe(false);
  });

  test("disables the simulated service path outside test or explicit server demo mode", async () => {
    const originalNodeEnv = process.env.NODE_ENV;
    const originalDemoMode = process.env.LOVEALL_DEMO_MODE;
    process.env.NODE_ENV = "production";
    delete process.env.LOVEALL_DEMO_MODE;
    try {
      await expect(createSimulatedContribution(validInput)).rejects.toMatchObject({
        statusCode: 403,
        code: "SIMULATED_CONTRIBUTION_DISABLED",
      });
      expect(prisma.$transaction).not.toHaveBeenCalled();
    } finally {
      if (originalNodeEnv === undefined) delete process.env.NODE_ENV;
      else process.env.NODE_ENV = originalNodeEnv;
      if (originalDemoMode === undefined) delete process.env.LOVEALL_DEMO_MODE;
      else process.env.LOVEALL_DEMO_MODE = originalDemoMode;
    }
  });

  test.each([
    ["invalid source", { source: "SYNTHETIC_DEMO" }, "INVALID_CONTRIBUTION_SOURCE"],
    ["invalid purpose", { purpose: "UNSUPPORTED_PURPOSE" }, "INVALID_CONTRIBUTION_PURPOSE"],
  ])("rejects %s", async (_label, override, code) => {
    await expect(createContribution({ ...validInput, ...override })).rejects.toMatchObject({ statusCode: 400, code });
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  test("accepts the mapped DOMESTIC_DONATION spelling and a schema funding purpose", async () => {
    const tx = setupTransaction();
    await createContribution({ ...validInput, source: " domestic_donation ", purpose: "FOOD" });
    expect(tx.contribution.create.mock.calls[0][0].data).toMatchObject({ source: "DOMESTIC_DONATION", purpose: "FOOD" });
  });

  test.each([
    ["greater", "10000.01"],
    ["less", "9999.99"],
  ])("rejects an allocation total %s than the contribution amount", async (_label, foodAmount) => {
    const allocations = validInput.allocations.map((allocation) => ({ ...allocation }));
    allocations[0].amount = foodAmount;
    await expect(createContribution({ ...validInput, allocations })).rejects.toMatchObject({
      statusCode: 400,
      message: "Allocation total must exactly match the contribution amount",
    });
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  test.each(["0", "0.00", "-1.00", "-0.01", "12.345", "not-money"])(
    "rejects invalid contribution amount %s",
    async (totalAmount) => {
      await expect(createContribution({ ...validInput, totalAmount })).rejects.toMatchObject({ statusCode: 400 });
      expect(prisma.$transaction).not.toHaveBeenCalled();
    }
  );

  test.each(["-0.01", "1.001", "invalid"])("rejects invalid allocation amount %s", async (amount) => {
    const allocations = validInput.allocations.map((allocation) => ({ ...allocation }));
    allocations[0].amount = amount;
    await expect(createContribution({ ...validInput, allocations })).rejects.toMatchObject({ statusCode: 400 });
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  test("allows a subset of supported pools when the supplied allocations reconcile", async () => {
    const tx = setupTransaction({ existingPoolIds: [POOL_IDS.FOOD] });
    const created = await createContribution({
      ...validInput,
      allocations: [{ fundPoolId: POOL_IDS.FOOD, amount: "10000.00" }],
    });
    expect(tx.contribution.create).toHaveBeenCalledTimes(1);
    expect(created.allocations.create).toEqual([{ fundPoolId: POOL_IDS.FOOD, amount: "10000.00" }]);
  });

  test("rejects an allocation referencing an unsupported named pool", async () => {
    const tx = setupTransaction({ unsupportedPoolId: POOL_IDS.FOOD });
    await expect(createContribution(validInput)).rejects.toMatchObject({
      statusCode: 400,
      code: "UNSUPPORTED_FUND_POOL",
    });
    expect(tx.contribution.create).not.toHaveBeenCalled();
  });

  test("rejects an unknown fund pool without creating a contribution", async () => {
    const tx = setupTransaction({ existingPoolIds: validInput.allocations.slice(1).map((allocation) => allocation.fundPoolId) });
    await expect(createContribution(validInput)).rejects.toMatchObject({ statusCode: 400, code: "UNKNOWN_FUND_POOL" });
    expect(tx.contribution.create).not.toHaveBeenCalled();
  });

  test("rejects malformed and duplicate pool identifiers before querying Prisma", async () => {
    await expect(createContribution({
      ...validInput,
      allocations: [{ fundPoolId: "not-a-uuid", amount: "10000.00" }],
    })).rejects.toMatchObject({ statusCode: 400 });
    await expect(createContribution({
      ...validInput,
      allocations: [
        { fundPoolId: POOL_IDS.FOOD, amount: "5000.00" },
        { fundPoolId: POOL_IDS.FOOD, amount: "5000.00" },
      ],
    })).rejects.toMatchObject({ statusCode: 400 });
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  test("returns a clear conflict for an existing duplicate payment/reference ID", async () => {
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
    await expect(createContribution(validInput)).rejects.toMatchObject({ statusCode: 409, code: "DUPLICATE_CONTRIBUTION_REFERENCE" });
  });

  test("translates a concurrent reference-code update P2002 to the same conflict", async () => {
    prisma.$transaction.mockRejectedValueOnce(Object.assign(new Error("unique conflict"), {
      code: "P2002",
      meta: { target: ["reference_code"] },
    }));

    await expect(updateContribution("contribution-1", { referenceCode: "TAKEN-REFERENCE" })).rejects.toMatchObject({
      statusCode: 409,
      code: "DUPLICATE_CONTRIBUTION_REFERENCE",
    });
  });
});
