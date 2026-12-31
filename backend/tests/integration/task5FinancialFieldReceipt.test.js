const { resolveTask5DisposableDatabaseUrl } = require("../helpers/task5DisposableDatabase");
const task5DatabaseUrl = resolveTask5DisposableDatabaseUrl();

if (!task5DatabaseUrl) {
  test.skip("requires an explicitly configured local loveall_task5_test PostgreSQL database", () => {});
} else {
  process.env.DATABASE_URL = task5DatabaseUrl;
  const { randomUUID } = require("crypto");
  const testId = randomUUID();
  const organisationId = randomUUID();
  const adminId = randomUUID();
  const fieldWorkerId = "task5-fake-field-worker";
  const supervisorId = "task5-fake-supervisor";

  jest.doMock("../../src/middleware/auth.middleware", () => ({
    authenticate: (req, res, next) => {
      const token = req.get("Authorization")?.replace(/^Bearer\s+/i, "");
      const actors = {
        "task5-field-token": {
          id: fieldWorkerId,
          role: "FIELD_WORKER",
          organisationId,
          organisationMembershipStatus: "ACTIVE",
        },
        "task5-supervisor-token": {
          id: supervisorId,
          role: "SUPERVISOR",
          organisationId,
          organisationMembershipStatus: "ACTIVE",
        },
      };
      req.user = actors[token];
      if (!req.user) return res.status(401).json({ success: false, message: "Authentication required" });
      return next();
    },
  }));
  jest.doMock("../../src/storage/storage.service.js", () => ({
    uploadToImageKit: jest.fn(async () => ({
      url: "https://evidence.test/task5-simulated-meal.jpg",
      fileId: "task5-simulated-evidence",
      name: "task5-simulated-meal.jpg",
      filePath: "/synthetic/task5-simulated-meal.jpg",
    })),
  }));

  const express = require("express");
  const request = require("supertest");
  const demoScenario = require("../fixtures/demo-scenario.json");
  const prisma = require("../../src/database/prisma");
  const { createSimulatedContribution } = require("../../src/services/contribution.service");
  const { createFundingSourceFromAllocation } = require("../../src/services/fundingSource.service");
  const { validateAndReleaseTransfer } = require("../../src/services/transfer.service");
  const { getDatabase } = require("../../src/ledger-prototype/database");
  const {
    initializeMealRecordsTable,
    clearAllMealRecords,
  } = require("../../src/ledger-prototype/seedMealRecords");
  const mealRecordLedger = require("../../src/ledger-prototype/mealRecordLedger.service");
  const fundingProvenanceStore = require("../../src/ledger-prototype/mealRecordFundingProvenance.service");
  const blockService = require("../../src/ledger-prototype/block.service");
  const signatureService = require("../../src/ledger-prototype/signature.service");
  const keyStore = require("../../src/ledger-prototype/generateKeys");
  const { createIsolatedDatabases } = require("../ledger-prototype/isolatedDatabases");
  const prototypeLedgerRoutes = require("../../src/routes/prototype-ledger.routes");
  const publicRoutes = require("../../src/routes/public.routes");

  const app = express();
  app.use(express.json());
  app.use("/api/prototype-ledger", prototypeLedgerRoutes);
  app.use("/api/public", publicRoutes);

  function amountToCents(value) {
    const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(String(value));
    if (!match) throw new Error("Dashboard amount is not a valid non-negative monetary value");
    return BigInt(match[1]) * 100n + BigInt((match[2] || "").padEnd(2, "0") || "0");
  }

  function centsToAmount(cents) {
    return `${cents / 100n}.${String(cents % 100n).padStart(2, "0")}`;
  }

  const auth = (token) => ({ Authorization: `Bearer ${token}` });
  const referenceCode = `TASK5-PAY-${testId}`;
  const createdPoolIds = [];
  let isolatedDatabases;
  let contributionId;
  let fundingSourceId;
  let partnerId;
  let transferId;
  let scheduleId;
  let foodAllocationId;
  let foodAllocationAmount;
  let transferAmount;
  let dashboardBefore;
  let dashboardAfter;

  beforeAll(async () => {
    jest.setTimeout(60000);
    isolatedDatabases = createIsolatedDatabases();
    initializeMealRecordsTable();
    fundingProvenanceStore.ensureMealRecordFundingProvenanceTable(getDatabase());
    signatureService.initializeSignatureTable();

    await prisma.organisation.create({
      data: {
        id: organisationId,
        legalName: `Fictional Task 5 Provenance Test ${testId}`,
        organisationType: "NONPROFIT",
        legalForm: "TRUST",
        registrationNumber: `TASK5-PROV-${testId}`,
        officialEmail: `task5-prov-${testId}@example.test`,
        status: "ACTIVE",
      },
    });
    await prisma.user.create({
      data: {
        id: adminId,
        username: `task5-prov-admin-${testId}`,
        email: `task5-prov-admin-${testId}@example.test`,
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

    const dashboardBeforeResponse = await request(app).get("/api/public/transparency-totals");
    if (dashboardBeforeResponse.status !== 200 || !dashboardBeforeResponse.body?.success) {
      throw new Error("Could not capture simulated financial dashboard totals before the test flow");
    }
    dashboardBefore = dashboardBeforeResponse.body.data;

    const pools = {};
    for (const pool of demoScenario.fundPools) {
      let row = await prisma.fundPool.findUnique({ where: { name: pool.name } });
      if (!row) {
        row = await prisma.fundPool.create({
          data: { id: pool.id, name: pool.name, description: "Fictional Task 5 provenance test pool" },
        });
        createdPoolIds.push(row.id);
      }
      pools[pool.name] = row.id;
    }

    const contribution = await createSimulatedContribution({
      ...demoScenario.contribution,
      referenceCode,
      allocations: demoScenario.allocations.map((allocation) => ({
        fundPoolId: pools[demoScenario.fundPools.find((pool) => pool.id === allocation.fundPoolId).name],
        amount: allocation.amount,
      })),
    });
    contributionId = contribution.id;
    const foodAllocation = contribution.allocations.find((allocation) => allocation.fundPool.name === "FOOD");
    foodAllocationId = foodAllocation.id;
    foodAllocationAmount = String(foodAllocation.amount);
    const source = await createFundingSourceFromAllocation({ allocationId: foodAllocation.id, userId: adminId });
    fundingSourceId = source.id;

    const partner = await prisma.partner.create({
      data: {
        name: `Fictional Verified Task 5 Partner ${testId}`,
        registrationStatus: "VERIFIED",
        isActive: true,
        eligiblePurposes: ["FOOD"],
        organisationId,
      },
    });
    partnerId = partner.id;

    const released = await validateAndReleaseTransfer({
      sourceId: source.id,
      partnerId: partner.id,
      purpose: "FOOD",
      amount: "4000.00",
    }, { userId: adminId, organisationId });
    if (!released.accepted || released.status !== "RELEASED" ||
        released.disbursement?.status !== "PROCESSED" || released.disbursement?.isSimulated !== true) {
      throw new Error("The fictional contribution-to-disbursement setup did not complete");
    }
    transferId = released.transfer.id;
    scheduleId = released.disbursement.id;
    transferAmount = String(released.transfer.amount);

    const dashboardAfterResponse = await request(app).get("/api/public/transparency-totals");
    if (dashboardAfterResponse.status !== 200 || !dashboardAfterResponse.body?.success) {
      throw new Error("Could not capture simulated financial dashboard totals after the test flow");
    }
    dashboardAfter = dashboardAfterResponse.body.data;
  });

  afterAll(async () => {
    try {
      if (transferId) {
        await prisma.disbursementSchedule.deleteMany({ where: { transferId } });
        await prisma.transfer.deleteMany({ where: { id: transferId } });
      }
      if (fundingSourceId) await prisma.fundingSource.deleteMany({ where: { id: fundingSourceId } });
      if (partnerId) await prisma.partner.deleteMany({ where: { id: partnerId } });
      if (contributionId) {
        await prisma.contributionAllocation.deleteMany({ where: { contributionId } });
        await prisma.contribution.deleteMany({ where: { id: contributionId } });
      }
      if (createdPoolIds.length) await prisma.fundPool.deleteMany({ where: { id: { in: createdPoolIds } } });
      await prisma.organisationMembership.deleteMany({ where: { userId: adminId } });
      await prisma.user.deleteMany({ where: { id: adminId } });
      await prisma.organisation.deleteMany({ where: { id: organisationId } });
    } finally {
      await prisma.$disconnect();
      if (isolatedDatabases) isolatedDatabases.closeAndRemove();
    }
  });

  test("links the same simulated disbursement to EVT-DEMO-002 through final receipt verification", async () => {
    const [pendingDemo, approvedDemo] = demoScenario.fieldEvents;
    clearAllMealRecords();
    for (const demoEvent of [pendingDemo, approvedDemo]) {
      const response = await request(app)
        .post("/api/prototype-ledger/meal-records")
        .set(auth("task5-field-token"))
        .send(demoEvent.submission);
      expect(response.status).toBe(201);
      expect(response.body).toMatchObject({ recordId: demoEvent.recordId, approvalState: "pending", simulated: true });
    }

    const beforeApproval = await request(app).get("/api/prototype-ledger/meal-records/verified-impact");
    expect(beforeApproval.body).toMatchObject({ count: 0, totalMealsVerified: 0 });

    const linked = await request(app)
      .post(`/api/prototype-ledger/meal-records/${approvedDemo.recordId}/funding-provenance`)
      .set(auth("task5-field-token"))
      .send({
        disbursementScheduleId: scheduleId,
        organisationId: "client-org-must-be-ignored",
        paymentReferenceCode: "CLIENT-SUPPLIED-MUST-BE-IGNORED",
        amount: "0.01",
        isSimulated: false,
      });
    expect(linked.status).toBe(201);
    expect(linked.body).toMatchObject({ success: true, recordId: approvedDemo.recordId, simulated: true });
    expect(linked.body).not.toHaveProperty("paymentReferenceCode");
    expect(linked.body).not.toHaveProperty("contributionId");
    expect(linked.body).not.toHaveProperty("fundingSourceId");
    expect(linked.body).not.toHaveProperty("transferId");

    const reused = await request(app)
      .post(`/api/prototype-ledger/meal-records/${pendingDemo.recordId}/funding-provenance`)
      .set(auth("task5-field-token"))
      .send({ disbursementScheduleId: scheduleId });
    expect(reused.status).toBe(409);
    expect(reused.body.code).toBe("FIELD_EVENT_PROVENANCE_ALREADY_LINKED");

    const evidence = await request(app)
      .post(`/api/prototype-ledger/meal-records/${approvedDemo.recordId}/evidence`)
      .set(auth("task5-field-token"))
      .attach("file", Buffer.from([0xff, 0xd8, 0xff, 0x00, 0x01, 0xff, 0xd9]), {
        filename: "synthetic-meal-evidence.jpg",
        contentType: "image/jpeg",
      });
    expect(evidence.status).toBe(201);

    const approval = await request(app)
      .patch(`/api/prototype-ledger/meal-records/${approvedDemo.recordId}/approve`)
      .set(auth("task5-supervisor-token"))
      .send({});
    expect(approval.status).toBe(200);
    expect(approval.body.ledgerCommitmentState).toBe("committed");

    const verifiedImpact = await request(app).get("/api/prototype-ledger/meal-records/verified-impact");
    expect(verifiedImpact.body).toMatchObject({ count: 1, totalMealsVerified: 30 });
    expect(getDatabase().prepare("SELECT approval_state FROM meal_records WHERE record_id = ?")
      .get(pendingDemo.recordId).approval_state).toBe("pending");

    const approvedEventId = mealRecordLedger.getMealLedgerEventId(approvedDemo.recordId);
    const event = require("../../src/ledger-prototype/eventRepository").getEventById(approvedEventId);
    expect(event).toMatchObject({
      eventType: "MEAL_DISTRIBUTION_VERIFIED",
      mealCount: 30,
      fundingProvenanceReference: linked.body.provenanceReference,
      fundingProvenanceHash: linked.body.provenanceHash,
    });
    const privateLink = fundingProvenanceStore.getFundingProvenanceByReference(
      getDatabase(), linked.body.provenanceReference
    );
    expect(privateLink.hashValid).toBe(true);
    expect(privateLink.snapshot).toMatchObject({
      organisationId,
      contributionId,
      paymentReferenceCode: referenceCode,
      fundingSourceId,
      transferId,
      disbursementScheduleId: scheduleId,
    });

    const membership = blockService.getPrivateLedgerDb().prepare(
      "SELECT block_number FROM ledger_block_events WHERE event_id = ?"
    ).get(approvedEventId);
    expect(membership).toBeTruthy();
    keyStore.generateKeyPair("FOUNDATION");
    keyStore.generateKeyPair("INDEPENDENT_WITNESS");
    signatureService.signBlockAsFoundation(membership.block_number);
    signatureService.signBlockAsWitness(membership.block_number);
    expect(signatureService.finaliseBlock(membership.block_number).success).toBe(true);

    const published = await request(app).get("/api/prototype-ledger/daily-block-hash");
    expect(published.status).toBe(200);
    expect(published.body.blockHash).toBe(blockService.getBlock(membership.block_number).block_hash);

    const receiptResponse = await request(app).get(`/api/prototype-ledger/receipt/${approvedEventId}`);
    expect(receiptResponse.status).toBe(200);
    expect(receiptResponse.body.verified).toBe(true);
    expect(receiptResponse.body.signatures.foundation).toMatchObject({ role: "FOUNDATION" });
    expect(receiptResponse.body.signatures.witness).toMatchObject({ role: "INDEPENDENT_WITNESS" });
    expect(receiptResponse.body.event).toMatchObject({
      fundingProvenanceReference: linked.body.provenanceReference,
      fundingProvenanceHash: linked.body.provenanceHash,
    });
    expect(JSON.stringify(receiptResponse.body)).not.toContain(referenceCode);
    expect(JSON.stringify(receiptResponse.body)).not.toContain(contributionId);
    expect(JSON.stringify(receiptResponse.body)).not.toContain(fundingSourceId);
    expect(JSON.stringify(receiptResponse.body)).not.toContain(transferId);

    const verifiedReceipt = await request(app)
      .post("/api/prototype-ledger/receipt/verify")
      .send({ receipt: receiptResponse.body });
    expect(verifiedReceipt.body).toMatchObject({
      valid: true,
      verified: true,
      failures: [],
      checks: {
        fundingProvenanceValid: true,
        foundationSignatureValid: true,
        witnessSignatureValid: true,
        differentSignerFingerprints: true,
      },
    });

    const dashboardDeltas = {
      receivedAmount: amountToCents(dashboardAfter.receivedAmount) - amountToCents(dashboardBefore.receivedAmount),
      allocatedAmount: amountToCents(dashboardAfter.allocatedAmount) - amountToCents(dashboardBefore.allocatedAmount),
      disbursedAmount: amountToCents(dashboardAfter.disbursedAmount) - amountToCents(dashboardBefore.disbursedAmount),
    };
    expect(dashboardDeltas).toEqual({
      receivedAmount: 1000000n,
      allocatedAmount: 1000000n,
      disbursedAmount: 400000n,
    });

    const report = {
      label: "SIMULATED TEST DATA ONLY - TASK 5 DEMONSTRATION REPORT",
      financialFlow: {
        paymentReference: referenceCode,
        contributionId,
        allocation: {
          id: foodAllocationId,
          pool: "FOOD",
          amount: centsToAmount(amountToCents(foodAllocationAmount)),
        },
        transfer: { id: transferId, amount: centsToAmount(amountToCents(transferAmount)), status: "RELEASED" },
        disbursementSchedule: { id: scheduleId, status: "PROCESSED" },
      },
      fieldImpact: {
        approvedEventId: approvedDemo.recordId,
        verifiedMealCount: verifiedImpact.body.totalMealsVerified,
        totals: {
          count: verifiedImpact.body.count,
          totalMealsVerified: verifiedImpact.body.totalMealsVerified,
        },
      },
      signatures: {
        foundation: {
          role: receiptResponse.body.signatures.foundation?.role,
          fingerprint: receiptResponse.body.signatures.foundation?.fingerprint,
        },
        independentWitness: {
          role: receiptResponse.body.signatures.witness?.role,
          fingerprint: receiptResponse.body.signatures.witness?.fingerprint,
        },
        bothVerified: Boolean(
          verifiedReceipt.body.checks.foundationSignatureValid &&
          verifiedReceipt.body.checks.witnessSignatureValid
        ),
      },
      publishedBlock: {
        number: published.body.blockNumber,
        hash: published.body.blockHash,
      },
      receipt: {
        id: receiptResponse.body.receiptId,
        merkleProof: receiptResponse.body.proof,
        verification: {
          valid: verifiedReceipt.body.valid,
          verified: verifiedReceipt.body.verified,
          reason: verifiedReceipt.body.reason,
          checks: verifiedReceipt.body.checks,
          failures: verifiedReceipt.body.failures,
        },
      },
      financialDashboard: {
        before: dashboardBefore,
        after: dashboardAfter,
        deltas: {
          receivedAmount: centsToAmount(dashboardDeltas.receivedAmount),
          allocatedAmount: centsToAmount(dashboardDeltas.allocatedAmount),
          disbursedAmount: centsToAmount(dashboardDeltas.disbursedAmount),
        },
      },
    };
    console.log(`TASK 5 DEMONSTRATION REPORT\n${JSON.stringify(report, null, 2)}`);

    const alteredReceipt = structuredClone(receiptResponse.body);
    alteredReceipt.event.fundingProvenanceHash = "f".repeat(64);
    const alteredVerification = await request(app)
      .post("/api/prototype-ledger/receipt/verify")
      .send({ receipt: alteredReceipt });
    expect(alteredVerification.body).toMatchObject({
      verified: false,
      checks: { fundingProvenanceValid: false },
    });

    getDatabase().prepare("UPDATE meal_record_funding_provenance SET snapshot_json = ? WHERE record_id = ?")
      .run(JSON.stringify({ ...privateLink.snapshot, paymentReferenceCode: "PAY-TAMPERED" }), approvedDemo.recordId);
    const tamperedSnapshotVerification = await request(app)
      .post("/api/prototype-ledger/receipt/verify")
      .send({ receipt: receiptResponse.body });
    expect(tamperedSnapshotVerification.body).toMatchObject({
      verified: false,
      checks: { fundingProvenanceValid: false },
    });

    getDatabase().prepare("DELETE FROM meal_record_funding_provenance WHERE record_id = ?")
      .run(approvedDemo.recordId);
    const missingSnapshotVerification = await request(app)
      .post("/api/prototype-ledger/receipt/verify")
      .send({ receipt: receiptResponse.body });
    expect(missingSnapshotVerification.body).toMatchObject({
      verified: false,
      checks: { fundingProvenanceValid: false },
    });
  });
}
