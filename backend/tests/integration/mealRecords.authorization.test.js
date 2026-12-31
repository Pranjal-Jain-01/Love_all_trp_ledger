// Exercise route authorization without JWT/Prisma access. The real role
// middleware remains active; this test-only authenticator supplies fixed users.
jest.mock("../../src/middleware/auth.middleware", () => ({
  authenticate: (req, res, next) => {
    const actors = {
      "worker-token": { id: "worker-1", role: "FIELD_WORKER", organisationId: "org-1", organisationMembershipStatus: "ACTIVE" },
      "worker-two-token": { id: "worker-2", role: "FIELD_WORKER", organisationId: "org-1", organisationMembershipStatus: "ACTIVE" },
      "worker-org-two-token": { id: "worker-3", role: "FIELD_WORKER", organisationId: "org-2", organisationMembershipStatus: "ACTIVE" },
      "pending-worker-token": { id: "worker-pending", role: "FIELD_WORKER", organisationId: "org-1", organisationMembershipStatus: "PENDING" },
      "supervisor-token": { id: "supervisor-1", role: "SUPERVISOR", organisationId: "org-1", organisationMembershipStatus: "ACTIVE" },
      "supervisor-org-two-token": { id: "supervisor-2", role: "SUPERVISOR", organisationId: "org-2", organisationMembershipStatus: "ACTIVE" },
      "worker-as-supervisor-token": { id: "worker-1", role: "SUPERVISOR", organisationId: "org-1", organisationMembershipStatus: "ACTIVE" },
      "ordinary-token": { id: "ordinary-1", role: "DONOR", organisationId: "org-1", organisationMembershipStatus: "ACTIVE" },
    };
    const token = req.get("Authorization")?.replace(/^Bearer\s+/i, "");
    const actor = actors[token];
    if (!actor) {
      return res.status(401).json({ success: false, message: "Authentication required" });
    }
    req.user = actor;
    return next();
  },
}));

jest.mock("../../src/storage/storage.service.js", () => ({
  uploadToImageKit: jest.fn(),
}));

const express = require("express");
const request = require("supertest");
const { uploadToImageKit } = require("../../src/storage/storage.service");
const { getDatabase } = require("../../src/ledger-prototype/database");
const {
  initializeMealRecordsTable,
  clearAllMealRecords,
  correctPersonalDetails,
  erasePersonalDetails,
  getMealRecord,
} = require("../../src/ledger-prototype/seedMealRecords");
const { getEventById, eventExists, getEventVerificationData } = require("../../src/ledger-prototype/eventRepository");
const blockService = require("../../src/ledger-prototype/block.service");
const mealRecordLedger = require("../../src/ledger-prototype/mealRecordLedger.service");
const signatureService = require("../../src/ledger-prototype/signature.service");
const keyStore = require("../../src/ledger-prototype/generateKeys");
const { verifyEventHash } = require("../../src/ledger-prototype/eventHash.service");
const prototypeLedgerRoutes = require("../../src/routes/prototype-ledger.routes");
const { createIsolatedDatabases } = require("../ledger-prototype/isolatedDatabases");
const demoScenario = require("../fixtures/demo-scenario.json");

let isolatedDatabases;
const app = express();
app.use(express.json());
app.use("/api/prototype-ledger", prototypeLedgerRoutes);

function mealRecord(recordId, overrides = {}) {
  return {
    recordId,
    jobId: "MEAL001",
    qrCode: "QR-MEAL001",
    time: "2026-12-20T10:00:00.000Z",
    location: "Test Kitchen",
    mealCount: 25,
    photoAsset: null,
    personalDetails: {},
    notes: "Synthetic integration-test record",
    ...overrides,
  };
}

function postMeal(record, token = "worker-token") {
  return request(app)
    .post("/api/prototype-ledger/meal-records")
    .set("Authorization", `Bearer ${token}`)
    .send(record);
}

function decide(recordId, decision, token = "supervisor-token", body = {}) {
  return request(app)
    .patch(`/api/prototype-ledger/meal-records/${recordId}/${decision}`)
    .set("Authorization", `Bearer ${token}`)
    .send(body);
}

function listMeals(token, query = "") {
  return request(app)
    .get(`/api/prototype-ledger/meal-records${query}`)
    .set("Authorization", `Bearer ${token}`);
}

function attachServerEvidence(recordId) {
  getDatabase().prepare("UPDATE meal_records SET photo_asset = ? WHERE record_id = ?")
    .run(`https://evidence.test/${recordId}.jpg`, recordId);
}

function insertLegacyMeal(recordId, approvalState = "pending", mealCount = 10) {
  getDatabase().prepare(
    `INSERT INTO meal_records (
       record_id, job_id, time, location, meal_count, approval_state,
       personal_details, public_totals, simulated
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`
  ).run(
    recordId,
    `JOB-${recordId}`,
    "2026-12-20T10:00:00.000Z",
    "Legacy Kitchen",
    mealCount,
    approvalState,
    JSON.stringify({ contactName: "legacy private value" }),
    JSON.stringify({ mealsServed: mealCount })
  );
}

beforeAll(() => {
  // This configures the SQLite module before the test makes its first DB call.
  isolatedDatabases = createIsolatedDatabases();
});

beforeEach(() => {
  initializeMealRecordsTable();
  clearAllMealRecords();
});

afterAll(() => {
  if (isolatedDatabases) isolatedDatabases.closeAndRemove();
});

describe("prototype meal-record authorization", () => {
  test("resolves a registered job ID and its QR value to the same simulated job", async () => {
    const byId = await request(app).get("/api/prototype-ledger/meal-jobs/lookup?identifier=MEAL001").set("Authorization", "Bearer worker-token");
    const byQr = await request(app).get("/api/prototype-ledger/meal-jobs/lookup?identifier=QR-MEAL001").set("Authorization", "Bearer worker-token");
    expect(byId.status).toBe(200);
    expect(byQr.status).toBe(200);
    expect(byId.body.job).toMatchObject({ jobId: "MEAL001", qrCode: "QR-MEAL001", simulated: true });
    expect(byQr.body.job).toEqual(byId.body.job);
    expect((await request(app).get("/api/prototype-ledger/meal-jobs/lookup?identifier=MEAL003").set("Authorization", "Bearer worker-token")).status).toBe(404);
    expect((await request(app).get("/api/prototype-ledger/meal-jobs/lookup?identifier=UNKNOWN").set("Authorization", "Bearer worker-token")).status).toBe(404);
  });

  test("rejects inactive MEAL003 submission without creating a record or changing verified totals", async () => {
    const before = await request(app).get("/api/prototype-ledger/meal-records/verified-impact");
    const response = await postMeal(mealRecord("MEAL-INACTIVE-JOB", {
      jobId: "MEAL003",
      qrCode: "QR-MEAL003",
      mealCount: 12,
    }));
    const record = getDatabase().prepare("SELECT record_id FROM meal_records WHERE record_id = ?").get("MEAL-INACTIVE-JOB");
    const after = await request(app).get("/api/prototype-ledger/meal-records/verified-impact");

    expect(response.status).toBe(400);
    expect(record).toBeUndefined();
    expect(after.body).toMatchObject({ count: before.body.count, totalMealsVerified: before.body.totalMealsVerified });
  });

  test("rejects arbitrary jobs, mismatched QR values, client evidence URLs and invalid capture fields", async () => {
    const arbitrary = await postMeal(mealRecord("MEAL-ARBITRARY", { jobId: "JOB-UNKNOWN", qrCode: "QR-UNKNOWN" }));
    const mismatched = await postMeal(mealRecord("MEAL-MISMATCH", { qrCode: "QR-MEAL002" }));
    expect(arbitrary.status).toBe(400);
    expect(mismatched.status).toBe(400);

    const suppliedUrl = await postMeal(mealRecord("MEAL-CLIENT-URL", { photoAsset: "https://attacker.test/proof.jpg" }));
    expect(suppliedUrl.status).toBe(201);
    expect(getDatabase().prepare("SELECT photo_asset FROM meal_records WHERE record_id = ?").get("MEAL-CLIENT-URL").photo_asset).toBeNull();

    for (const overrides of [
      { time: "2026-12-20T10:00" },
      { location: " " },
      { location: "x" },
      { mealCount: "" },
      { mealCount: 2.5 },
    ]) {
      expect((await postMeal(mealRecord(`MEAL-INVALID-${Math.random()}`, overrides))).status).toBe(400);
    }
  });

  test("requires server-recorded evidence for approval while allowing rejection without evidence", async () => {
    await postMeal(mealRecord("MEAL-NO-EVIDENCE"));
    const approve = await decide("MEAL-NO-EVIDENCE", "approve");
    expect(approve.status).toBe(409);
    expect(approve.body.message).toMatch(/server-recorded photo evidence/i);
    expect((await decide("MEAL-NO-EVIDENCE", "reject")).status).toBe(200);
  });

  test("pending records do not create meal events or block memberships", async () => {
    const recordId = "MEAL-NO-PENDING-COMMIT";
    await postMeal(mealRecord(recordId));
    const eventId = mealRecordLedger.getMealLedgerEventId(recordId);
    expect(eventExists(eventId)).toBe(false);
    expect(blockService.getPrivateLedgerDb().prepare(
      "SELECT COUNT(*) AS count FROM ledger_block_events WHERE event_id = ?"
    ).get(eventId).count).toBe(0);
  });

  test("approval transaction failure rolls back approval, outbox, and event insertion", async () => {
    const recordId = "MEAL-ROLLBACK-APPROVAL";
    await postMeal(mealRecord(recordId));
    attachServerEvidence(recordId);
    mealRecordLedger.ensureMealRecordCommitmentTable(getDatabase());
    const eventId = mealRecordLedger.getMealLedgerEventId(recordId);
    getDatabase().exec(`
      CREATE TRIGGER fail_meal_event_insert
      BEFORE INSERT ON events
      WHEN NEW.event_id = '${eventId}'
      BEGIN SELECT RAISE(ABORT, 'injected isolated event insertion failure'); END;
    `);

    const response = await decide(recordId, "approve");
    getDatabase().exec("DROP TRIGGER fail_meal_event_insert");
    expect(response.status).toBe(500);
    expect(getDatabase().prepare("SELECT approval_state FROM meal_records WHERE record_id = ?").get(recordId).approval_state).toBe("pending");
    expect(getDatabase().prepare("SELECT decision FROM meal_record_authorizations WHERE record_id = ?").get(recordId).decision).toBeNull();
    expect(getDatabase().prepare("SELECT COUNT(*) AS count FROM meal_record_ledger_commitments WHERE record_id = ?").get(recordId).count).toBe(0);
    expect(eventExists(eventId)).toBe(false);
  });

  test("rejected records do not create meal events or block memberships", async () => {
    const recordId = "MEAL-NO-REJECTED-COMMIT";
    await postMeal(mealRecord(recordId));
    expect((await decide(recordId, "reject")).status).toBe(200);
    const eventId = mealRecordLedger.getMealLedgerEventId(recordId);
    expect(eventExists(eventId)).toBe(false);
    expect(blockService.getPrivateLedgerDb().prepare(
      "SELECT COUNT(*) AS count FROM ledger_block_events WHERE event_id = ?"
    ).get(eventId).count).toBe(0);
  });

  test("runs the simulated job through evidence upload, supervisor approval, and verified aggregate", async () => {
    const lookup = await request(app).get("/api/prototype-ledger/meal-jobs/lookup?identifier=QR-MEAL002").set("Authorization", "Bearer worker-token");
    expect(lookup.status).toBe(200);
    const recordId = "MEAL-END-TO-END";
    const submitted = await postMeal(mealRecord(recordId, { jobId: lookup.body.job.jobId, qrCode: lookup.body.job.qrCode, mealCount: 42 }));
    expect(submitted.status).toBe(201);
    expect(submitted.body.approvalState).toBe("pending");
    expect((await request(app).get("/api/prototype-ledger/meal-records/verified-impact")).body.totalMealsVerified).toBe(0);

    uploadToImageKit.mockResolvedValueOnce({ url: "https://evidence.test/meal-end-to-end.jpg", fileId: "synthetic-file" });
    const evidence = await request(app)
      .post(`/api/prototype-ledger/meal-records/${recordId}/evidence`)
      .set("Authorization", "Bearer worker-token")
      .attach("file", Buffer.from([0xff, 0xd8, 0xff, 0x00, 0x01, 0xff, 0xd9]), { filename: "meal.jpg", contentType: "image/jpeg" });
    expect(evidence.status).toBe(201);
    expect(evidence.body.data.photoAsset).toBe("https://evidence.test/meal-end-to-end.jpg");

    const pending = await listMeals("supervisor-token", "?approvalState=pending");
    expect(pending.body.records.find((record) => record.recordId === recordId).photoAsset).toBe(evidence.body.data.photoAsset);
    const approval = await decide(recordId, "approve");
    expect(approval.status).toBe(200);
    expect(approval.body.ledgerCommitmentState).toBe("committed");
    const eventId = mealRecordLedger.getMealLedgerEventId(recordId);
    const canonicalMealEvent = getEventById(eventId);
    expect(canonicalMealEvent).toMatchObject({
      eventType: "MEAL_DISTRIBUTION_VERIFIED",
      mealCount: 42,
      eventId,
      sourceRecordReference: eventId,
      simulated: true,
    });
    expect(canonicalMealEvent).not.toHaveProperty("jobId");
    expect(canonicalMealEvent).not.toHaveProperty("location");
    expect(canonicalMealEvent).not.toHaveProperty("photoAsset");
    expect(blockService.getPrivateLedgerDb().prepare(
      "SELECT COUNT(*) AS count FROM ledger_block_events WHERE event_id = ?"
    ).get(eventId).count).toBe(1);
    expect((await listMeals("supervisor-token", "?approvalState=pending")).body.records.some((record) => record.recordId === recordId)).toBe(false);
    const totals = await request(app).get("/api/prototype-ledger/meal-records/verified-impact");
    expect(totals.body.totalMealsVerified).toBe(42);
    expect(totals.body).not.toHaveProperty("records");
  });

  test("denies unauthenticated field submission", async () => {
    const response = await request(app)
      .post("/api/prototype-ledger/meal-records")
      .send(mealRecord("MEAL-UNAUTH"));

    expect(response.status).toBe(401);
  });

  test("denies a field worker without active organisation membership", async () => {
    const response = await postMeal(mealRecord("MEAL-INACTIVE-MEMBERSHIP"), "pending-worker-token");

    expect(response.status).toBe(403);
    expect(getDatabase().prepare("SELECT COUNT(*) AS count FROM meal_records").get().count).toBe(0);
  });

  test("allows an authenticated field worker to submit and records it as pending", async () => {
    const response = await postMeal(mealRecord("MEAL-PENDING"));

    expect(response.status).toBe(201);
    expect(response.body.approvalState).toBe("pending");
    const db = getDatabase();
    expect(db.prepare("SELECT approval_state FROM meal_records WHERE record_id = ?").get("MEAL-PENDING").approval_state).toBe("pending");
    expect(db.prepare("SELECT submitted_by_id, organisation_id FROM meal_record_authorizations WHERE record_id = ?").get("MEAL-PENDING")).toEqual({
      submitted_by_id: "worker-1",
      organisation_id: "org-1",
    });
  });

  test("denies unauthenticated meal-record reads", async () => {
    const response = await request(app).get("/api/prototype-ledger/meal-records");

    expect(response.status).toBe(401);
  });

  test("field workers can read only their own records and receive no personal details", async () => {
    await postMeal(mealRecord("MEAL-OWN"));
    await postMeal(mealRecord("MEAL-OTHER-WORKER"), "worker-two-token");

    const response = await listMeals("worker-token");

    expect(response.status).toBe(200);
    expect(response.body.records.map((record) => record.recordId)).toEqual(["MEAL-OWN"]);
    expect(response.body.records[0]).not.toHaveProperty("personalDetails");
  });

  test("supervisors can read only records attributed to their organisation", async () => {
    await postMeal(mealRecord("MEAL-ORG-ONE"));
    await postMeal(mealRecord("MEAL-ORG-TWO"), "worker-org-two-token");

    const response = await listMeals("supervisor-org-two-token");

    expect(response.status).toBe(200);
    expect(response.body.records.map((record) => record.recordId)).toEqual(["MEAL-ORG-TWO"]);
  });

  test("legacy records without trusted attribution remain unavailable to scoped reads", async () => {
    insertLegacyMeal("MEAL-LEGACY-PENDING");

    const workerResponse = await listMeals("worker-token");
    const supervisorResponse = await listMeals("supervisor-token");

    expect(workerResponse.body.records).toEqual([]);
    expect(supervisorResponse.body.records).toEqual([]);
  });

  test("does not infer organisation for attribution rows created before organisation scoping", async () => {
    const db = getDatabase();
    db.exec("DROP TABLE meal_record_authorizations");
    db.exec(`
      CREATE TABLE meal_record_authorizations (
        record_id TEXT PRIMARY KEY NOT NULL,
        submitted_by_id TEXT NOT NULL,
        reviewed_by_id TEXT,
        decision TEXT,
        reviewed_at TEXT,
        FOREIGN KEY (record_id) REFERENCES meal_records(record_id) ON DELETE CASCADE
      )
    `);
    insertLegacyMeal("MEAL-LEGACY-ATTRIBUTION");
    db.prepare("INSERT INTO meal_record_authorizations (record_id, submitted_by_id) VALUES (?, ?)")
      .run("MEAL-LEGACY-ATTRIBUTION", "worker-1");

    const response = await listMeals("worker-token");
    const attribution = db.prepare("SELECT submitted_by_id, organisation_id FROM meal_record_authorizations WHERE record_id = ?")
      .get("MEAL-LEGACY-ATTRIBUTION");

    expect(response.body.records).toEqual([]);
    expect(attribution).toEqual({ submitted_by_id: "worker-1", organisation_id: null });
  });

  test("ignores client-supplied approved status and identity fields", async () => {
    const response = await postMeal(mealRecord("MEAL-CLIENT-STATUS", {
      approvalState: "approved",
      status: "approved",
      submittedById: "supervisor-1",
      reviewedById: "supervisor-1",
    }));

    expect(response.status).toBe(201);
    expect(response.body.approvalState).toBe("pending");
    const db = getDatabase();
    expect(db.prepare("SELECT approval_state FROM meal_records WHERE record_id = ?").get("MEAL-CLIENT-STATUS").approval_state).toBe("pending");
    expect(db.prepare("SELECT submitted_by_id, reviewed_by_id FROM meal_record_authorizations WHERE record_id = ?").get("MEAL-CLIENT-STATUS")).toEqual({
      submitted_by_id: "worker-1",
      reviewed_by_id: null,
    });
  });

  test.each(["approve", "reject"])("denies field workers from %s", async (decision) => {
    await postMeal(mealRecord(`MEAL-WORKER-${decision}`));
    const response = await decide(`MEAL-WORKER-${decision}`, decision, "worker-token");

    expect(response.status).toBe(403);
    expect(getDatabase().prepare("SELECT approval_state FROM meal_records WHERE record_id = ?").get(`MEAL-WORKER-${decision}`).approval_state).toBe("pending");
  });

  test.each(["approve", "reject"])("denies ordinary users from %s", async (decision) => {
    await postMeal(mealRecord(`MEAL-ORDINARY-${decision}`));
    const response = await decide(`MEAL-ORDINARY-${decision}`, decision, "ordinary-token");

    expect(response.status).toBe(403);
    expect(getDatabase().prepare("SELECT approval_state FROM meal_records WHERE record_id = ?").get(`MEAL-ORDINARY-${decision}`).approval_state).toBe("pending");
  });

  test("allows a supervisor to approve a pending record and attributes the decision to the authenticated user", async () => {
    await postMeal(mealRecord("MEAL-APPROVE"));
    attachServerEvidence("MEAL-APPROVE");
    const response = await decide("MEAL-APPROVE", "approve", "supervisor-token", {
      userId: "worker-2",
      reviewerId: "worker-2",
    });

    expect(response.status).toBe(200);
    expect(response.body.approvalState).toBe("approved");
    expect(getDatabase().prepare("SELECT approval_state FROM meal_records WHERE record_id = ?").get("MEAL-APPROVE").approval_state).toBe("approved");
    expect(getDatabase().prepare("SELECT submitted_by_id, reviewed_by_id, decision FROM meal_record_authorizations WHERE record_id = ?").get("MEAL-APPROVE")).toMatchObject({
      submitted_by_id: "worker-1",
      reviewed_by_id: "supervisor-1",
      decision: "approved",
    });
  });

  test("allows a supervisor to reject a pending record", async () => {
    await postMeal(mealRecord("MEAL-REJECT"));
    const response = await decide("MEAL-REJECT", "reject");

    expect(response.status).toBe(200);
    expect(response.body.approvalState).toBe("rejected");
    expect(getDatabase().prepare("SELECT approval_state FROM meal_records WHERE record_id = ?").get("MEAL-REJECT").approval_state).toBe("rejected");
    expect(getDatabase().prepare("SELECT reviewed_by_id, decision FROM meal_record_authorizations WHERE record_id = ?").get("MEAL-REJECT")).toMatchObject({
      reviewed_by_id: "supervisor-1",
      decision: "rejected",
    });
  });

  test.each(["approve", "reject"])("denies supervisors from another organisation from %s", async (decision) => {
    await postMeal(mealRecord(`MEAL-OTHER-ORG-${decision}`));
    const response = await decide(`MEAL-OTHER-ORG-${decision}`, decision, "supervisor-org-two-token");

    expect(response.status).toBe(404);
    expect(getDatabase().prepare("SELECT approval_state FROM meal_records WHERE record_id = ?").get(`MEAL-OTHER-ORG-${decision}`).approval_state).toBe("pending");
  });

  test("prevents a reviewer from approving a record they submitted", async () => {
    await postMeal(mealRecord("MEAL-SELF-REVIEW"));
    const response = await decide("MEAL-SELF-REVIEW", "approve", "worker-as-supervisor-token");

    expect(response.status).toBe(403);
    expect(getDatabase().prepare("SELECT approval_state FROM meal_records WHERE record_id = ?").get("MEAL-SELF-REVIEW").approval_state).toBe("pending");
  });

  test("repeated approval confirms commitment without changing reviewer attribution", async () => {
    await postMeal(mealRecord("MEAL-REPEATED-APPROVE"));
    attachServerEvidence("MEAL-REPEATED-APPROVE");
    expect((await decide("MEAL-REPEATED-APPROVE", "approve")).status).toBe(200);
    const repeated = await decide("MEAL-REPEATED-APPROVE", "approve");
    expect(repeated.status).toBe(200);
    expect(repeated.body.ledgerCommitmentState).toBe("committed");
    expect(getDatabase().prepare(
      "SELECT reviewed_by_id FROM meal_record_authorizations WHERE record_id = ?"
    ).get("MEAL-REPEATED-APPROVE").reviewed_by_id).toBe("supervisor-1");
    const eventId = mealRecordLedger.getMealLedgerEventId("MEAL-REPEATED-APPROVE");
    expect(getDatabase().prepare("SELECT COUNT(*) AS count FROM events WHERE event_id = ?").get(eventId).count).toBe(1);
    expect(blockService.getPrivateLedgerDb().prepare("SELECT COUNT(*) AS count FROM ledger_block_events WHERE event_id = ?").get(eventId).count).toBe(1);

    await postMeal(mealRecord("MEAL-REJECT-THEN-APPROVE"));
    expect((await decide("MEAL-REJECT-THEN-APPROVE", "reject")).status).toBe(200);
    expect((await decide("MEAL-REJECT-THEN-APPROVE", "approve")).status).toBe(404);
  });

  test("concurrent approval and retry create one event and one block membership", async () => {
    const recordId = "MEAL-CONCURRENT-APPROVAL";
    await postMeal(mealRecord(recordId));
    attachServerEvidence(recordId);
    const responses = await Promise.all([decide(recordId, "approve"), decide(recordId, "approve")]);
    expect(responses.map((response) => response.status)).toEqual([200, 200]);
    const eventId = mealRecordLedger.getMealLedgerEventId(recordId);
    expect(getDatabase().prepare("SELECT COUNT(*) AS count FROM events WHERE event_id = ?").get(eventId).count).toBe(1);
    expect(blockService.getPrivateLedgerDb().prepare("SELECT COUNT(*) AS count FROM ledger_block_events WHERE event_id = ?").get(eventId).count).toBe(1);
    expect(getDatabase().prepare(
      "SELECT reviewed_by_id FROM meal_record_authorizations WHERE record_id = ?"
    ).get(recordId).reviewed_by_id).toBe("supervisor-1");
  });

  test("block append failure stays pending and supervisor refresh recovers it", async () => {
    const recordId = "MEAL-RECOVER-BLOCK-FAILURE";
    await postMeal(mealRecord(recordId, { mealCount: 7 }));
    attachServerEvidence(recordId);
    const before = (await request(app).get("/api/prototype-ledger/meal-records/verified-impact")).body;
    const appendSpy = jest.spyOn(blockService, "appendEventToLedger").mockImplementationOnce(() => {
      throw new Error("injected isolated block append failure");
    });

    const failed = await decide(recordId, "approve");
    appendSpy.mockRestore();
    expect(failed.status).toBe(503);
    expect(failed.body).toMatchObject({ approvalState: "approved", ledgerCommitmentState: "pending", retryable: true });
    expect((await request(app).get("/api/prototype-ledger/meal-records/verified-impact")).body).toMatchObject({
      count: before.count,
      totalMealsVerified: before.totalMealsVerified,
    });

    const eventId = mealRecordLedger.getMealLedgerEventId(recordId);
    expect(eventExists(eventId)).toBe(true);
    expect(blockService.getPrivateLedgerDb().prepare("SELECT COUNT(*) AS count FROM ledger_block_events WHERE event_id = ?").get(eventId).count).toBe(0);
    const supervisorRefresh = await listMeals("supervisor-token", "?approvalState=approved");
    expect(supervisorRefresh.status).toBe(200);
    expect(supervisorRefresh.body.records.find((record) => record.recordId === recordId).ledgerCommitmentState).toBe("committed");
    expect(blockService.getPrivateLedgerDb().prepare("SELECT COUNT(*) AS count FROM ledger_block_events WHERE event_id = ?").get(eventId).count).toBe(1);
  });

  test("supervisor reconciliation commits an eligible approved record missing its outbox row", async () => {
    const recordId = "MEAL-RECOVER-MISSING-OUTBOX";
    await postMeal(mealRecord(recordId, { mealCount: 9 }));
    attachServerEvidence(recordId);
    getDatabase().prepare("UPDATE meal_records SET approval_state = 'approved' WHERE record_id = ?").run(recordId);
    getDatabase().prepare(
      `UPDATE meal_record_authorizations
       SET reviewed_by_id = 'supervisor-1', decision = 'approved', reviewed_at = ?
       WHERE record_id = ?`
    ).run(new Date().toISOString(), recordId);

    const before = (await request(app).get("/api/prototype-ledger/meal-records/verified-impact")).body;
    expect(before.totalMealsVerified).toBe(0);
    const refreshed = await listMeals("supervisor-token", "?approvalState=approved");
    expect(refreshed.status).toBe(200);
    expect(refreshed.body.records.find((record) => record.recordId === recordId).ledgerCommitmentState).toBe("committed");
    const after = (await request(app).get("/api/prototype-ledger/meal-records/verified-impact")).body;
    expect(after.count).toBe(before.count + 1);
    expect(after.totalMealsVerified).toBe(before.totalMealsVerified + 9);
  });

  test("retry recovers when block insertion succeeded but outbox update failed", async () => {
    const recordId = "MEAL-RECOVER-OUTBOX-FAILURE";
    await postMeal(mealRecord(recordId));
    attachServerEvidence(recordId);
    mealRecordLedger.ensureMealRecordCommitmentTable(getDatabase());
    getDatabase().exec(`
      CREATE TRIGGER fail_meal_commitment_update
      BEFORE UPDATE OF commitment_state ON meal_record_ledger_commitments
      WHEN NEW.commitment_state = 'committed'
      BEGIN SELECT RAISE(FAIL, 'injected isolated outbox failure'); END;
    `);

    const failed = await decide(recordId, "approve");
    expect(failed.status).toBe(503);
    expect(failed.body.ledgerCommitmentState).toBe("pending");
    const eventId = mealRecordLedger.getMealLedgerEventId(recordId);
    expect(blockService.getPrivateLedgerDb().prepare("SELECT COUNT(*) AS count FROM ledger_block_events WHERE event_id = ?").get(eventId).count).toBe(1);

    getDatabase().exec("DROP TRIGGER fail_meal_commitment_update");
    const retry = await decide(recordId, "approve");
    expect(retry.status).toBe(200);
    expect(retry.body.ledgerCommitmentState).toBe("committed");
    expect(getDatabase().prepare("SELECT COUNT(*) AS count FROM events WHERE event_id = ?").get(eventId).count).toBe(1);
    expect(blockService.getPrivateLedgerDb().prepare("SELECT COUNT(*) AS count FROM ledger_block_events WHERE event_id = ?").get(eventId).count).toBe(1);
  });

  test("serializes concurrent supervisor decisions so only one can succeed", async () => {
    await postMeal(mealRecord("MEAL-CONCURRENT-DECISION"));
    attachServerEvidence("MEAL-CONCURRENT-DECISION");
    const responses = await Promise.all([
      decide("MEAL-CONCURRENT-DECISION", "approve"),
      decide("MEAL-CONCURRENT-DECISION", "reject"),
    ]);
    expect(responses.map((response) => response.status).sort()).toEqual([200, 404]);
    const row = getDatabase().prepare("SELECT approval_state FROM meal_records WHERE record_id = ?").get("MEAL-CONCURRENT-DECISION");
    expect(["approved", "rejected"]).toContain(row.approval_state);
  });

  test("keeps pending and rejected records out of verified totals and counts approved records", async () => {
    await postMeal(mealRecord("MEAL-TOTAL-PENDING", { mealCount: 10 }));
    await postMeal(mealRecord("MEAL-TOTAL-REJECTED", { mealCount: 20 }));
    await postMeal(mealRecord("MEAL-TOTAL-APPROVED", { mealCount: 35 }));
    attachServerEvidence("MEAL-TOTAL-APPROVED");
    insertLegacyMeal("MEAL-TOTAL-LEGACY-APPROVED", "approved", 100);
    await decide("MEAL-TOTAL-REJECTED", "reject");
    await decide("MEAL-TOTAL-APPROVED", "approve");

    const response = await request(app).get("/api/prototype-ledger/meal-records/verified-impact");

    expect(response.status).toBe(200);
    expect(response.body.count).toBe(1);
    expect(response.body.totalMealsVerified).toBe(35);
    expect(response.body).not.toHaveProperty("records");
    expect(JSON.stringify(response.body)).not.toContain("legacy private value");
    expect(JSON.stringify(response.body)).not.toContain("MEAL-TOTAL-APPROVED");
    const eventId = mealRecordLedger.getMealLedgerEventId("MEAL-TOTAL-APPROVED");
    expect(getDatabase().prepare("SELECT COUNT(*) AS count FROM events WHERE event_id = ?").get(eventId).count).toBe(1);
    expect(blockService.getPrivateLedgerDb().prepare("SELECT COUNT(*) AS count FROM ledger_block_events WHERE event_id = ?").get(eventId).count).toBe(1);
  });

  test("runs the Task 5 demo events from pending through approval and verified aggregate", async () => {
    const [pendingDemo, approvedDemo] = demoScenario.fieldEvents;
    signatureService.initializeSignatureTable();
    const existingEvents = getDatabase().prepare("SELECT * FROM events ORDER BY event_id").all();
    const existingMemberships = blockService.getPrivateLedgerDb().prepare(
      "SELECT * FROM ledger_block_events ORDER BY block_number, leaf_index"
    ).all();
    const existingBlocks = blockService.getPrivateLedgerDb().prepare(
      "SELECT * FROM ledger_blocks ORDER BY block_number"
    ).all();

    for (const demoEvent of [pendingDemo, approvedDemo]) {
      const response = await postMeal(demoEvent.submission);
      expect(response.status).toBe(201);
      expect(response.body).toMatchObject({
        simulated: true,
        recordId: demoEvent.recordId,
        approvalState: "pending",
      });
      expect(getDatabase().prepare(
        "SELECT simulated, approval_state FROM meal_records WHERE record_id = ?"
      ).get(demoEvent.recordId)).toEqual({ simulated: 1, approval_state: "pending" });
    }

    const beforeApproval = await request(app).get("/api/prototype-ledger/meal-records/verified-impact");
    expect(beforeApproval.body).toMatchObject({ count: 0, totalMealsVerified: 0 });

    attachServerEvidence(approvedDemo.recordId);
    const approval = await decide(approvedDemo.recordId, "approve");
    expect(approval.status).toBe(200);

    const verified = await request(app).get("/api/prototype-ledger/meal-records/verified-impact");
    expect(verified.body).toMatchObject({ count: 1, totalMealsVerified: 30 });
    expect(verified.body).not.toHaveProperty("records");
    expect(JSON.stringify(verified.body)).not.toContain(pendingDemo.recordId);
    expect(JSON.stringify(verified.body)).not.toContain(approvedDemo.recordId);

    expect(getDatabase().prepare(
      "SELECT approval_state FROM meal_records WHERE record_id = ?"
    ).get(pendingDemo.recordId).approval_state).toBe(pendingDemo.expectedApprovalState);
    expect(getDatabase().prepare(
      "SELECT approval_state, simulated FROM meal_records WHERE record_id = ?"
    ).get(approvedDemo.recordId)).toEqual({ approval_state: approvedDemo.expectedApprovalState, simulated: 1 });
    expect(getDatabase().prepare(
      "SELECT reviewed_by_id, decision FROM meal_record_authorizations WHERE record_id = ?"
    ).get(approvedDemo.recordId)).toEqual({
      reviewed_by_id: approvedDemo.reviewerId,
      decision: approvedDemo.decision,
    });
    expect(getDatabase().prepare(
      "SELECT commitment_state FROM meal_record_ledger_commitments WHERE record_id = ?"
    ).get(approvedDemo.recordId).commitment_state).toBe(approvedDemo.expectedCommitmentState);
    expect(blockService.verifyBlockChain()).toMatchObject({ valid: true, overall: "PASS" });

    const pendingEventId = mealRecordLedger.getMealLedgerEventId(pendingDemo.recordId);
    const approvedEventId = mealRecordLedger.getMealLedgerEventId(approvedDemo.recordId);
    expect(eventExists(pendingEventId)).toBe(false);
    expect(blockService.getPrivateLedgerDb().prepare(
      "SELECT COUNT(*) AS count FROM ledger_block_events WHERE event_id = ?"
    ).get(pendingEventId).count).toBe(0);
    const pendingReceipt = await request(app).get(`/api/prototype-ledger/receipt/${pendingEventId}`);
    expect(pendingReceipt.status).toBe(404);
    expect(pendingReceipt.body).not.toHaveProperty("verified", true);
    expect(getDatabase().prepare(
      "SELECT COUNT(*) AS count FROM events WHERE event_id = ?"
    ).get(approvedEventId).count).toBe(1);
    expect(blockService.getPrivateLedgerDb().prepare(
      "SELECT COUNT(*) AS count FROM ledger_block_events WHERE event_id = ?"
    ).get(approvedEventId).count).toBe(1);

    const approvedMembership = blockService.getPrivateLedgerDb().prepare(
      "SELECT block_number, event_id FROM ledger_block_events WHERE event_id = ?"
    ).get(approvedEventId);
    expect(approvedMembership).toMatchObject({ event_id: approvedEventId });

    keyStore.generateKeyPair("FOUNDATION");
    keyStore.generateKeyPair("INDEPENDENT_WITNESS");

    const foundationSignature = signatureService.signBlockAsFoundation(approvedMembership.block_number);
    const witnessSignature = signatureService.signBlockAsWitness(approvedMembership.block_number);
    expect(foundationSignature.signedBlockHash).toBe(witnessSignature.signedBlockHash);

    const finalisation = signatureService.finaliseBlock(approvedMembership.block_number);
    expect(finalisation.success).toBe(true);
    expect(blockService.getBlock(approvedMembership.block_number).status).toBe(
      signatureService.BLOCK_STATUS.FINAL
    );

    const publishedBlock = await request(app).get("/api/prototype-ledger/daily-block-hash");
    expect(publishedBlock.status).toBe(200);
    expect(publishedBlock.body).toMatchObject({
      blockNumber: approvedMembership.block_number,
      blockHash: blockService.getBlock(approvedMembership.block_number).block_hash,
      merkleRoot: blockService.getBlock(approvedMembership.block_number).merkle_root,
      simulated: true,
      blockHashValid: true,
    });

    const generatedReceipt = await request(app).get(
      `/api/prototype-ledger/receipt/${approvedEventId}`
    );
    expect(generatedReceipt.status).toBe(200);
    expect(generatedReceipt.body).toMatchObject({
      eventId: approvedEventId,
      verified: true,
      block: {
        blockNumber: publishedBlock.body.blockNumber,
        blockHash: publishedBlock.body.blockHash,
        merkleRoot: publishedBlock.body.merkleRoot,
      },
      verification: {
        verified: true,
        checks: {
          eventCommitmentValid: true,
          merkleInclusionValid: true,
          blockHashValid: true,
          chainIntegrityValid: true,
          finalBlock: true,
          foundationSignatureValid: true,
          witnessSignatureValid: true,
          differentSignerFingerprints: true,
          receiptFieldsMatchLedger: true,
        },
      },
    });

    const receiptVerification = await request(app)
      .post("/api/prototype-ledger/receipt/verify")
      .send({ receipt: generatedReceipt.body });
    expect(receiptVerification.status).toBe(200);
    expect(receiptVerification.body).toMatchObject({
      valid: true,
      verified: true,
      failures: [],
    });

    expect(getDatabase().prepare(
      "SELECT * FROM events WHERE event_id NOT IN (?, ?) ORDER BY event_id"
    ).all(pendingEventId, approvedEventId)).toEqual(existingEvents);
    expect(blockService.getPrivateLedgerDb().prepare(
      "SELECT * FROM ledger_block_events WHERE event_id NOT IN (?, ?) ORDER BY block_number, leaf_index"
    ).all(pendingEventId, approvedEventId)).toEqual(existingMemberships);
    expect(blockService.getPrivateLedgerDb().prepare(
      "SELECT * FROM ledger_blocks ORDER BY block_number LIMIT ?"
    ).all(existingBlocks.length)).toEqual(existingBlocks);
  });

  test("excludes an approved committed record when reviewer attribution is missing", async () => {
    const recordId = "MEAL-TOTAL-MISSING-REVIEWER";
    await postMeal(mealRecord(recordId, { mealCount: 41 }));
    attachServerEvidence(recordId);
    expect((await decide(recordId, "approve")).status).toBe(200);
    getDatabase().prepare(
      "UPDATE meal_record_authorizations SET reviewed_by_id = NULL WHERE record_id = ?"
    ).run(recordId);

    const response = await request(app).get("/api/prototype-ledger/meal-records/verified-impact");
    expect(response.body).toMatchObject({ count: 0, totalMealsVerified: 0 });
    expect(getDatabase().prepare(
      "SELECT commitment_state FROM meal_record_ledger_commitments WHERE record_id = ?"
    ).get(recordId).commitment_state).toBe("committed");
  });

  test("excludes an approved record with no reviewer attribution row", async () => {
    insertLegacyMeal("MEAL-TOTAL-NO-AUTHORIZATION", "approved", 43);

    const response = await request(app).get("/api/prototype-ledger/meal-records/verified-impact");
    expect(response.body).toMatchObject({ count: 0, totalMealsVerified: 0 });
  });

  test("excludes an approved committed record whose recorded decision is not approved", async () => {
    const recordId = "MEAL-TOTAL-DECISION-MISMATCH";
    await postMeal(mealRecord(recordId, { mealCount: 47 }));
    attachServerEvidence(recordId);
    expect((await decide(recordId, "approve")).status).toBe(200);
    getDatabase().prepare(
      "UPDATE meal_record_authorizations SET decision = 'rejected' WHERE record_id = ?"
    ).run(recordId);

    const response = await request(app).get("/api/prototype-ledger/meal-records/verified-impact");
    expect(response.body).toMatchObject({ count: 0, totalMealsVerified: 0 });
    expect(getDatabase().prepare(
      "SELECT commitment_state FROM meal_record_ledger_commitments WHERE record_id = ?"
    ).get(recordId).commitment_state).toBe("committed");
  });

  test("counts multiple valid records once each across repeated approved decisions", async () => {
    const records = [
      { id: "MEAL-TOTAL-MULTI-1", meals: 12 },
      { id: "MEAL-TOTAL-MULTI-2", meals: 28 },
    ];
    for (const item of records) {
      await postMeal(mealRecord(item.id, { mealCount: item.meals }));
      attachServerEvidence(item.id);
      expect((await decide(item.id, "approve")).status).toBe(200);
    }
    expect((await decide(records[0].id, "approve")).status).toBe(200);

    const response = await request(app).get("/api/prototype-ledger/meal-records/verified-impact");
    expect(response.body).toMatchObject({ count: 2, totalMealsVerified: 40 });
    for (const item of records) {
      const eventId = mealRecordLedger.getMealLedgerEventId(item.id);
      expect(getDatabase().prepare("SELECT COUNT(*) AS count FROM events WHERE event_id = ?").get(eventId).count).toBe(1);
      expect(blockService.getPrivateLedgerDb().prepare("SELECT COUNT(*) AS count FROM ledger_block_events WHERE event_id = ?").get(eventId).count).toBe(1);
    }
  });

  test("keeps the same verified meal aggregate and ledger commitment valid through correction and erasure", async () => {
    const recordId = "MEAL-PRIVACY-AGGREGATE-LIFECYCLE";
    const originalDetails = {
      contactName: "Synthetic Meal Contact Original",
      contactEmail: "meal-original@example.invalid",
      contactPhone: "+1-555-0191",
      organization: "Synthetic Meal Organization Original",
    };
    const correctedDetails = {
      contactName: "Synthetic Meal Contact Corrected",
      contactEmail: "meal-corrected@example.invalid",
      contactPhone: "+1-555-0192",
      organization: "Synthetic Meal Organization Corrected",
    };
    await postMeal(mealRecord(recordId, { mealCount: 53, personalDetails: originalDetails }));

    const aggregate = async () => {
      const response = await request(app).get("/api/prototype-ledger/meal-records/verified-impact");
      expect(response.status).toBe(200);
      expect(response.body).not.toHaveProperty("records");
      return response.body;
    };
    expect(await aggregate()).toMatchObject({ count: 0, totalMealsVerified: 0 });

    attachServerEvidence(recordId);
    expect((await decide(recordId, "approve")).status).toBe(200);
    const approvedTotals = { count: 1, totalMealsVerified: 53 };
    expect(await aggregate()).toMatchObject(approvedTotals);

    const eventId = mealRecordLedger.getMealLedgerEventId(recordId);
    const readLedgerSnapshot = () => ({
      event: getDatabase().prepare("SELECT * FROM events WHERE event_id = ?").get(eventId),
      memberships: blockService.getPrivateLedgerDb().prepare(
        "SELECT * FROM ledger_block_events WHERE event_id = ? ORDER BY block_number"
      ).all(eventId),
      blocks: blockService.getPrivateLedgerDb().prepare(
        "SELECT * FROM ledger_blocks ORDER BY block_number"
      ).all(),
    });
    const committedLedger = readLedgerSnapshot();
    const verificationData = getEventVerificationData(eventId);
    expect(committedLedger.memberships).toHaveLength(1);
    expect(committedLedger.memberships[0].event_hash).toBe(verificationData.hash);
    expect(verifyEventHash(verificationData.canonicalEvent, verificationData.salt, verificationData.hash)).toBe(true);
    expect(blockService.verifyBlockChain()).toMatchObject({ valid: true, overall: "PASS" });

    expect(correctPersonalDetails(recordId, correctedDetails)).toBe(true);
    expect(getMealRecord(recordId).personal_details).toEqual(correctedDetails);
    const afterCorrection = await aggregate();
    expect(afterCorrection).toMatchObject(approvedTotals);
    expect(JSON.stringify(afterCorrection)).not.toContain("Synthetic Meal Contact Corrected");
    expect(JSON.stringify(afterCorrection)).not.toContain("meal-corrected@example.invalid");
    expect(readLedgerSnapshot()).toEqual(committedLedger);
    expect(blockService.verifyBlockChain()).toMatchObject({ valid: true, overall: "PASS" });

    expect(erasePersonalDetails(recordId)).toBe(true);
    const erasedDetails = getMealRecord(recordId).personal_details;
    expect(erasedDetails).toMatchObject({
      contactName: "[ERASED]",
      contactPhone: "[ERASED]",
      contactEmail: "[ERASED]",
      organization: "[ERASED]",
    });
    const afterErasure = await aggregate();
    expect(afterErasure).toMatchObject(approvedTotals);
    expect(JSON.stringify(afterErasure)).not.toContain("Synthetic Meal Contact Original");
    expect(JSON.stringify(afterErasure)).not.toContain("Synthetic Meal Contact Corrected");
    expect(JSON.stringify(afterErasure)).not.toContain("meal-original@example.invalid");
    expect(JSON.stringify(afterErasure)).not.toContain("meal-corrected@example.invalid");
    expect(JSON.stringify(afterErasure)).not.toContain(recordId);
    expect(readLedgerSnapshot()).toEqual(committedLedger);
    expect(blockService.verifyBlockChain()).toMatchObject({ valid: true, overall: "PASS" });
  });
});
