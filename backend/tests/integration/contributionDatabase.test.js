const { resolveTask5DisposableDatabaseUrl } = require("../helpers/task5DisposableDatabase");
const task5DatabaseUrl = resolveTask5DisposableDatabaseUrl();

if (!task5DatabaseUrl) {
  test.skip("requires an explicitly configured local loveall_task5_test PostgreSQL database", () => {});
} else {
  // Set before loading Prisma or the app so this suite cannot inherit DATABASE_URL.
  process.env.DATABASE_URL = task5DatabaseUrl;
  const { randomUUID } = require("crypto");
  const testId = randomUUID();
  const organisationId = randomUUID();
  const adminId = randomUUID();
  const partnerId = randomUUID();
  jest.doMock("../../src/middleware/auth.middleware", () => ({
    authenticate: (req, _res, next) => {
      const organisationRole = req.get("x-task5-test-role") || "ORG_ADMIN";
      req.user = {
        id: adminId,
        role: "USER",
        organisationRole,
        organisationId,
        organisationMembershipStatus: "ACTIVE",
      };
      next();
    },
  }));

  const request = require("supertest");
  const demo = require("../fixtures/demo-scenario.json");
  const app = require("../../src/app.js");
  const prisma = require("../../src/database/prisma.js");
  const { createSimulatedContribution } = require("../../src/services/contribution.service.js");

  jest.setTimeout(30000);

  const referencePrefix = `TASK5-CONTRIB-${testId}`;
  const referenceCodes = {
    ordinary: `${referencePrefix}-ORDINARY`,
    simulated: `${referencePrefix}-SIMULATED`,
    duplicate: `${referencePrefix}-DUPLICATE`,
    flowOrdinary: `${referencePrefix}-FLOW-ORDINARY`,
    flowSimulated: `${referencePrefix}-FLOW-SIMULATED`,
  };
  const createdPoolIds = [];
  const createdFundingSourceIds = [];
  const createdTransferIds = [];
  let createdPartnerId;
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
    await prisma.organisation.create({
      data: {
        id: organisationId,
        legalName: `Fictional Task 5 Financial Demo ${testId}`,
        organisationType: "NONPROFIT",
        legalForm: "TRUST",
        registrationNumber: `TASK5-DEMO-${testId}`,
        officialEmail: `task5-demo-${testId}@example.test`,
        status: "ACTIVE",
      },
    });
    await prisma.user.create({
      data: {
        id: adminId,
        username: `task5-demo-admin-${testId}`,
        email: `task5-demo-admin-${testId}@example.test`,
        passwordHash: "fictional-test-hash",
        role: "USER",
        organisationId,
        organisationRole: "ORG_ADMIN",
        organisationMembershipStatus: "ACTIVE",
      },
    });
    await prisma.organisationMembership.create({
      data: { userId: adminId, organisationId, role: "ORG_ADMIN", isActive: true },
    });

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
      if (createdTransferIds.length) {
        await prisma.disbursementSchedule.deleteMany({ where: { transferId: { in: createdTransferIds } } });
        await prisma.transfer.deleteMany({ where: { id: { in: createdTransferIds } } });
      }
      if (createdFundingSourceIds.length) {
        await prisma.fundingSource.deleteMany({ where: { id: { in: createdFundingSourceIds } } });
      }
      if (createdPartnerId) {
        await prisma.partner.deleteMany({ where: { id: createdPartnerId } });
      }
      await prisma.contributionAllocation.deleteMany({
        where: { contribution: { referenceCode: { in: Object.values(referenceCodes) } } },
      });
      await prisma.contribution.deleteMany({
        where: { referenceCode: { in: Object.values(referenceCodes) } },
      });
      if (createdPoolIds.length) {
        await prisma.fundPool.deleteMany({ where: { id: { in: createdPoolIds } } });
      }
      await prisma.organisationMembership.deleteMany({ where: { userId: adminId } });
      await prisma.user.deleteMany({ where: { id: adminId } });
      await prisma.organisation.deleteMany({ where: { id: organisationId } });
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

    test("connects simulated and ordinary allocations to transfers, processed disbursements, and public totals", async () => {
      const totalsBefore = (await request(app).get("/api/public/transparency-totals")).body.data;

      const simulatedContribution = await createSimulatedContribution(fixtureInput(referenceCodes.flowSimulated));
      const ordinaryResponse = await request(app)
        .post("/api/contributions")
        .send({ ...fixtureInput(referenceCodes.flowOrdinary), isSimulated: true });
      expect(ordinaryResponse.status).toBe(201);
      expect(ordinaryResponse.body.data.isSimulated).toBe(false);

      const simulatedAllocations = await prisma.contributionAllocation.findMany({
        where: { contributionId: simulatedContribution.id },
        include: { fundPool: true },
      });
      const ordinaryAllocations = await prisma.contributionAllocation.findMany({
        where: { contributionId: ordinaryResponse.body.data.id },
        include: { fundPool: true },
      });
      expectFixtureAllocations(simulatedAllocations, simulatedContribution.totalAmount);
      expectFixtureAllocations(ordinaryAllocations, ordinaryResponse.body.data.totalAmount);

      const simulatedFoodAllocation = simulatedAllocations.find((row) => row.fundPool.name === "FOOD");
      const ordinaryFoodAllocation = ordinaryAllocations.find((row) => row.fundPool.name === "FOOD");
      const simulatedSourceResponse = await request(app)
        .post(`/api/contributions/allocations/${simulatedFoodAllocation.id}/funding-source`)
        .send({ organisationId: randomUUID(), isSimulated: false });
      expect(simulatedSourceResponse.status).toBe(201);
      const simulatedSource = simulatedSourceResponse.body.data;
      createdFundingSourceIds.push(simulatedSource.id);
      expect(simulatedSource).toMatchObject({
        sourceType: "DOMESTIC_DONATION",
        allowedPurposes: ["FOOD"],
        currency: "INR",
        isSimulated: true,
        organisationId,
        originAllocationId: simulatedFoodAllocation.id,
      });
      expect(Number(simulatedSource.availableBalance)).toBe(4000);

      const zeroAllocation = simulatedAllocations.find((row) => row.fundPool.name === "OPERATIONS");
      const zeroResponse = await request(app)
        .post(`/api/contributions/allocations/${zeroAllocation.id}/funding-source`)
        .send({});
      expect(zeroResponse.status).toBe(400);
      expect(await prisma.fundingSource.count({ where: { originAllocationId: zeroAllocation.id } })).toBe(0);

      const ordinarySourceResponse = await request(app)
        .post(`/api/contributions/allocations/${ordinaryFoodAllocation.id}/funding-source`)
        .send({ isSimulated: true });
      expect(ordinarySourceResponse.status).toBe(201);
      const ordinarySource = ordinarySourceResponse.body.data;
      createdFundingSourceIds.push(ordinarySource.id);
      expect(ordinarySource.isSimulated).toBe(false);

      const denied = await request(app)
        .post(`/api/contributions/allocations/${simulatedFoodAllocation.id}/funding-source`)
        .set("x-task5-test-role", "FIELD_WORKER")
        .send({});
      expect(denied.status).toBe(403);

      const partner = await prisma.partner.create({
        data: {
          id: partnerId,
          name: `Fictional Task 5 Verified Partner ${testId}`,
          registrationStatus: "VERIFIED",
          isActive: true,
          eligiblePurposes: ["FOOD"],
          organisationId,
        },
      });
      createdPartnerId = partner.id;
      const demoTransfer = demo.transferScenarios.find((scenario) => scenario.id === "TRF-DEMO-001");

      async function postTransfer(source, isSimulatedMarker) {
        const response = await request(app)
          .post("/api/transfers/create-transfer")
          .send({
            ...demoTransfer.input,
            sourceId: source.id,
            partnerId: partner.id,
            isSimulated: isSimulatedMarker,
          });
        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.status).toBe("RELEASED");
        createdTransferIds.push(response.body.transfer.id);
        return response.body;
      }

      const simulatedTransferResponse = await postTransfer(simulatedSource, false);
      expect(simulatedTransferResponse.transfer).toMatchObject({
        status: "RELEASED",
        isSimulated: true,
      });
      expect(Number(simulatedTransferResponse.transfer.amount)).toBe(4000);
      const simulatedSchedule = await prisma.disbursementSchedule.findFirst({
        where: { transferId: simulatedTransferResponse.transfer.id },
      });
      expect(simulatedSchedule).toMatchObject({ status: "PROCESSED", isSimulated: true });
      expect(simulatedSchedule.processedAt).toBeInstanceOf(Date);

      const ordinaryTransferResponse = await postTransfer(ordinarySource, true);
      expect(ordinaryTransferResponse.transfer).toMatchObject({ status: "RELEASED", isSimulated: false });
      const ordinarySchedule = await prisma.disbursementSchedule.findFirst({
        where: { transferId: ordinaryTransferResponse.transfer.id },
      });
      expect(ordinarySchedule).toMatchObject({ status: "PROCESSED", isSimulated: false });

      const totalsAfter = (await request(app).get("/api/public/transparency-totals")).body.data;
      expect(amountToCents(totalsAfter.receivedAmount) - amountToCents(totalsBefore.receivedAmount))
        .toBe(1000000n);
      expect(amountToCents(totalsAfter.allocatedAmount) - amountToCents(totalsBefore.allocatedAmount))
        .toBe(1000000n);
      expect(amountToCents(totalsAfter.disbursedAmount) - amountToCents(totalsBefore.disbursedAmount))
        .toBe(400000n);
      for (const expected of demo.allocations) {
        const poolName = demo.fundPools.find((pool) => pool.id === expected.fundPoolId).name;
        const before = totalsBefore.allocations.find((row) => row.pool === poolName);
        const after = totalsAfter.allocations.find((row) => row.pool === poolName);
        expect(amountToCents(after.amount) - amountToCents(before.amount)).toBe(amountToCents(expected.amount));
      }
    });
  });
}
