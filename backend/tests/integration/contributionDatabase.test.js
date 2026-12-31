const { resolveTask5DisposableDatabaseUrl } = require("../helpers/task5DisposableDatabase");
const task5DatabaseUrl = resolveTask5DisposableDatabaseUrl();

if (!task5DatabaseUrl) {
  test.skip("requires an explicitly configured local loveall_task5_test PostgreSQL database", () => {});
} else {
  // Set before loading Prisma or the app so this suite cannot inherit DATABASE_URL.
  process.env.DATABASE_URL = task5DatabaseUrl;
  jest.doMock("../../src/middleware/auth.middleware", () => ({
    authenticate: (req, _res, next) => {
      req.user = { id: "task5-disposable-contribution-test-admin", role: "ORG_ADMIN" };
      next();
    },
  }));

  const { randomUUID } = require("crypto");
  const request = require("supertest");
  const demo = require("../fixtures/demo-scenario.json");
  const app = require("../../src/app.js");
  const prisma = require("../../src/database/prisma.js");
  const { createSimulatedContribution } = require("../../src/services/contribution.service.js");

  jest.setTimeout(30000);

  const testId = randomUUID();
  const referencePrefix = `TASK5-CONTRIB-${testId}`;
  const referenceCodes = {
    ordinary: `${referencePrefix}-ORDINARY`,
    simulated: `${referencePrefix}-SIMULATED`,
    duplicate: `${referencePrefix}-DUPLICATE`,
  };
  const createdPoolIds = [];
  let poolIds;

  function fixtureInput(referenceCode) {
    return {
      ...demo.contribution,
      referenceCode,
      allocations: demo.allocations.map((allocation) => ({
        fundPoolId: poolIds[demo.fundPools.find((pool) => pool.id === allocation.fundPoolId).name],
        amount: allocation.amount,
      })),
    };
  }

  async function allocationCount(referenceCode) {
    return prisma.contributionAllocation.count({
      where: { contribution: { referenceCode } },
    });
  }

  function amountToCents(value) {
    const [whole, fraction = ""] = String(value).split(".");
    return BigInt(whole) * 100n + BigInt(fraction.padEnd(2, "0"));
  }

  function expectFixtureAllocations(allocations, contributionAmount) {
    const expectedByPool = Object.fromEntries(demo.allocations.map((allocation) => [
      demo.fundPools.find((pool) => pool.id === allocation.fundPoolId).name,
      amountToCents(allocation.amount),
    ]));
    const actualByPool = Object.fromEntries(allocations.map((allocation) => [
      allocation.fundPool.name,
      amountToCents(allocation.amount),
    ]));
    const actualTotal = allocations.reduce((sum, allocation) => sum + amountToCents(allocation.amount), 0n);

    expect(Object.keys(actualByPool).sort()).toEqual(Object.keys(expectedByPool).sort());
    expect(actualByPool).toEqual(expectedByPool);
    expect(actualTotal).toBe(amountToCents(contributionAmount));
    expect(actualByPool.OPERATIONS).toBe(0n);
  }

  beforeAll(async () => {
    poolIds = {};
    for (const pool of demo.fundPools) {
      let row = await prisma.fundPool.findUnique({ where: { name: pool.name } });
      if (!row) {
        row = await prisma.fundPool.create({
          data: { id: pool.id, name: pool.name, description: "Fictional Task 5 database test pool" },
        });
        createdPoolIds.push(row.id);
      }
      poolIds[pool.name] = row.id;
    }
  });

  afterAll(async () => {
    try {
      await prisma.contributionAllocation.deleteMany({
        where: { contribution: { referenceCode: { in: Object.values(referenceCodes) } } },
      });
      await prisma.contribution.deleteMany({
        where: { referenceCode: { in: Object.values(referenceCodes) } },
      });
      if (createdPoolIds.length) {
        await prisma.fundPool.deleteMany({ where: { id: { in: createdPoolIds } } });
      }
    } finally {
      await prisma.$disconnect();
    }
  });

  describe("contribution-to-allocation database integration", () => {
    test("persists ordinary HTTP contributions with all fixture allocations and ignores client simulation flags", async () => {
      const response = await request(app)
        .post("/api/contributions")
        .send({ ...fixtureInput(referenceCodes.ordinary), isSimulated: true });

      expect(response.status).toBe(201);
      expect(response.body.data).toMatchObject({
        referenceCode: referenceCodes.ordinary,
        source: "DOMESTIC_DONATION",
        purpose: "GENERAL",
        isSimulated: false,
      });
      expect(Number(response.body.data.totalAmount)).toBe(10000);
      expect(response.body.data.allocations).toHaveLength(5);
      expectFixtureAllocations(response.body.data.allocations, response.body.data.totalAmount);
      expect(await allocationCount(referenceCodes.ordinary)).toBe(5);
    });

    test("persists fixture data as simulated only through the internal test/demo path", async () => {
      const created = await createSimulatedContribution(fixtureInput(referenceCodes.simulated));
      const persisted = await prisma.contribution.findUnique({
        where: { referenceCode: referenceCodes.simulated },
        include: { allocations: { include: { fundPool: true } } },
      });

      expect(created.isSimulated).toBe(true);
      expect(persisted.isSimulated).toBe(true);
      expect(persisted.allocations).toHaveLength(5);
      expectFixtureAllocations(persisted.allocations, persisted.totalAmount);
      expect(await allocationCount(referenceCodes.simulated)).toBe(5);
    });

    test.each([
      ["invalid source", { source: "SYNTHETIC_DEMO" }],
      ["invalid purpose", { purpose: "NOT_A_PURPOSE" }],
      ["invalid amount", { totalAmount: "-1.00" }],
      ["allocation mismatch", { allocations: [{ fundPoolId: demo.fundPools[0].id, amount: "9999.99" }] }],
    ])("rejects %s without leaving contribution or allocation rows", async (_label, override) => {
      const referenceCode = `${referencePrefix}-${randomUUID()}`;
      const input = fixtureInput(referenceCode);
      const payload = { ...input, ...override, referenceCode };
      if (override.allocations) {
        payload.allocations = override.allocations.map((allocation) => ({
          ...allocation,
          fundPoolId: poolIds[demo.fundPools.find((pool) => pool.id === allocation.fundPoolId).name],
        }));
      }
      const response = await request(app).post("/api/contributions").send(payload);

      expect(response.status).toBe(400);
      expect(await prisma.contribution.findUnique({ where: { referenceCode } })).toBeNull();
      expect(await allocationCount(referenceCode)).toBe(0);
    });

    test("rejects a duplicate payment/reference ID without changing the existing allocations", async () => {
      const input = fixtureInput(referenceCodes.duplicate);
      const first = await request(app).post("/api/contributions").send(input);
      expect(first.status).toBe(201);

      const duplicate = await request(app).post("/api/contributions").send(input);

      expect(duplicate.status).toBe(409);
      expect(duplicate.body.code).toBe("DUPLICATE_CONTRIBUTION_REFERENCE");
      expect(await prisma.contribution.count({ where: { referenceCode: referenceCodes.duplicate } })).toBe(1);
      expect(await allocationCount(referenceCodes.duplicate)).toBe(5);
    });
  });
}
