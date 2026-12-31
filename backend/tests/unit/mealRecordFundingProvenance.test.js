const Database = require("better-sqlite3");
const {
  attachFundingProvenance,
  ensureMealRecordFundingProvenanceTable,
  getFundingProvenanceByRecordId,
  getFundingProvenanceByReference,
} = require("../../src/ledger-prototype/mealRecordFundingProvenance.service");
const { hashSnapshot } = require("../../src/ledger-prototype/fundingProvenanceHash");

function fixtureProvenance(scheduleId = "schedule-1") {
  const snapshot = {
    version: 1,
    organisationId: "org-1",
    contributionId: "contribution-1",
    paymentReferenceCode: "PAY-SYNTHETIC-001",
    contributionSource: "DOMESTIC_DONATION",
    contributionPurpose: "GENERAL",
    contributionAmount: "10000.00",
    allocationId: "allocation-1",
    fundPoolId: "pool-1",
    fundPoolName: "FOOD",
    allocationAmount: "4000.00",
    fundingSourceId: "source-1",
    transferId: "transfer-1",
    transferAmount: "4000.00",
    disbursementScheduleId: scheduleId,
    disbursementAmount: "4000.00",
    currency: "INR",
    processedAt: "2026-12-31T10:00:00.000Z",
    validatedAt: "2026-12-31T10:01:00.000Z",
  };
  return {
    provenanceReference: `00000000-0000-4000-8000-${scheduleId === "schedule-1" ? "000000000001" : "000000000002"}`,
    snapshot,
    provenanceHash: hashSnapshot(snapshot),
  };
}

function database() {
  const db = new Database(":memory:");
  db.exec(`
    CREATE TABLE meal_records (record_id TEXT PRIMARY KEY, approval_state TEXT NOT NULL);
    CREATE TABLE meal_record_authorizations (
      record_id TEXT PRIMARY KEY,
      submitted_by_id TEXT NOT NULL,
      organisation_id TEXT NOT NULL
    );
  `);
  db.prepare("INSERT INTO meal_records (record_id, approval_state) VALUES (?, 'pending')").run("meal-1");
  db.prepare("INSERT INTO meal_record_authorizations VALUES (?, ?, ?)").run("meal-1", "worker-1", "org-1");
  db.prepare("INSERT INTO meal_records (record_id, approval_state) VALUES (?, 'pending')").run("meal-2");
  db.prepare("INSERT INTO meal_record_authorizations VALUES (?, ?, ?)").run("meal-2", "worker-2", "org-1");
  ensureMealRecordFundingProvenanceTable(db);
  return db;
}

describe("private meal-record funding provenance persistence", () => {
  let db;
  beforeEach(() => { db = database(); });
  afterEach(() => db.close());

  test("stores one server-validated provenance snapshot for its pending submitting worker", () => {
    const provenance = fixtureProvenance();
    const result = attachFundingProvenance(db, {
      recordId: "meal-1",
      actorUserId: "worker-1",
      organisationId: "org-1",
      provenance,
    });

    expect(result).toMatchObject({
      recordId: "meal-1",
      provenanceReference: provenance.provenanceReference,
      provenanceHash: provenance.provenanceHash,
    });
    expect(getFundingProvenanceByRecordId(db, "meal-1").hashValid).toBe(true);
    expect(getFundingProvenanceByReference(db, provenance.provenanceReference).snapshot.paymentReferenceCode)
      .toBe("PAY-SYNTHETIC-001");
  });

  test("rejects reuse of a record or a disbursement schedule", () => {
    attachFundingProvenance(db, {
      recordId: "meal-1", actorUserId: "worker-1", organisationId: "org-1", provenance: fixtureProvenance(),
    });

    expect(() => attachFundingProvenance(db, {
      recordId: "meal-1", actorUserId: "worker-1", organisationId: "org-1", provenance: fixtureProvenance("schedule-2"),
    })).toThrow(expect.objectContaining({ statusCode: 409 }));
    expect(() => attachFundingProvenance(db, {
      recordId: "meal-2", actorUserId: "worker-2", organisationId: "org-1", provenance: fixtureProvenance(),
    })).toThrow(expect.objectContaining({ code: "FIELD_EVENT_PROVENANCE_ALREADY_LINKED" }));
  });

  test("rejects a different submitter or non-pending record", () => {
    expect(() => attachFundingProvenance(db, {
      recordId: "meal-1", actorUserId: "worker-2", organisationId: "org-1", provenance: fixtureProvenance(),
    })).toThrow(expect.objectContaining({ code: "FIELD_EVENT_PROVENANCE_NOT_ELIGIBLE" }));

    db.prepare("UPDATE meal_records SET approval_state = 'approved' WHERE record_id = ?").run("meal-1");
    expect(() => attachFundingProvenance(db, {
      recordId: "meal-1", actorUserId: "worker-1", organisationId: "org-1", provenance: fixtureProvenance(),
    })).toThrow(expect.objectContaining({ code: "FIELD_EVENT_PROVENANCE_NOT_ELIGIBLE" }));
  });

  test("detects a modified private snapshot when independently read", () => {
    const provenance = fixtureProvenance();
    attachFundingProvenance(db, {
      recordId: "meal-1", actorUserId: "worker-1", organisationId: "org-1", provenance,
    });
    db.prepare("UPDATE meal_record_funding_provenance SET snapshot_json = ? WHERE record_id = ?")
      .run(JSON.stringify({ ...provenance.snapshot, paymentReferenceCode: "PAY-ALTERED" }), "meal-1");

    expect(getFundingProvenanceByReference(db, provenance.provenanceReference).hashValid).toBe(false);
  });
});
