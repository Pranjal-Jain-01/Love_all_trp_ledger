const { hashSnapshot } = require("./fundingProvenanceHash");

function ensureMealRecordFundingProvenanceTable(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS meal_record_funding_provenance (
      record_id TEXT PRIMARY KEY NOT NULL,
      provenance_reference TEXT NOT NULL UNIQUE,
      disbursement_schedule_id TEXT NOT NULL UNIQUE,
      snapshot_json TEXT NOT NULL,
      provenance_hash TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (record_id) REFERENCES meal_records(record_id) ON DELETE RESTRICT
    );
    CREATE INDEX IF NOT EXISTS idx_meal_record_funding_provenance_hash
      ON meal_record_funding_provenance(provenance_hash);
  `);
}

function createProvenanceConflict(message) {
  return Object.assign(new Error(message), {
    statusCode: 409,
    code: "FIELD_EVENT_PROVENANCE_ALREADY_LINKED",
  });
}

function attachFundingProvenance(db, { recordId, actorUserId, organisationId, provenance }) {
  ensureMealRecordFundingProvenanceTable(db);
  if (!provenance?.snapshot || !provenance.provenanceReference || !provenance.provenanceHash ||
      hashSnapshot(provenance.snapshot) !== provenance.provenanceHash) {
    throw new Error("Validated financial provenance snapshot is invalid");
  }

  const attach = db.transaction(() => {
    const record = db.prepare(
      "SELECT approval_state FROM meal_records WHERE record_id = ?"
    ).get(recordId);
    const attribution = db.prepare(
      "SELECT submitted_by_id, organisation_id FROM meal_record_authorizations WHERE record_id = ?"
    ).get(recordId);

    if (!record || record.approval_state !== "pending" || !attribution ||
        attribution.submitted_by_id !== actorUserId || attribution.organisation_id !== organisationId) {
      const error = new Error("Only the submitting field worker can link provenance to their pending organisation event");
      error.statusCode = 409;
      error.code = "FIELD_EVENT_PROVENANCE_NOT_ELIGIBLE";
      throw error;
    }

    db.prepare(`
      INSERT INTO meal_record_funding_provenance (
        record_id, provenance_reference, disbursement_schedule_id,
        snapshot_json, provenance_hash, created_at
      ) VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      recordId,
      provenance.provenanceReference,
      provenance.snapshot.disbursementScheduleId,
      JSON.stringify(provenance.snapshot),
      provenance.provenanceHash,
      new Date().toISOString()
    );
  });

  try {
    attach.immediate();
  } catch (error) {
    if (String(error.code || "").startsWith("SQLITE_CONSTRAINT")) {
      throw createProvenanceConflict("A meal record or disbursement schedule already has a provenance link");
    }
    throw error;
  }

  return {
    recordId,
    provenanceReference: provenance.provenanceReference,
    provenanceHash: provenance.provenanceHash,
  };
}

function readRow(row) {
  if (!row) return null;
  let snapshot;
  try {
    snapshot = JSON.parse(row.snapshot_json);
  } catch {
    snapshot = null;
  }
  const computedHash = snapshot ? hashSnapshot(snapshot) : null;
  return {
    recordId: row.record_id,
    provenanceReference: row.provenance_reference,
    disbursementScheduleId: row.disbursement_schedule_id,
    snapshot,
    provenanceHash: row.provenance_hash,
    hashValid: Boolean(snapshot && computedHash === row.provenance_hash &&
      snapshot.disbursementScheduleId === row.disbursement_schedule_id),
  };
}

function getFundingProvenanceByRecordId(db, recordId) {
  ensureMealRecordFundingProvenanceTable(db);
  const row = db.prepare(
    "SELECT * FROM meal_record_funding_provenance WHERE record_id = ?"
  ).get(recordId);
  return readRow(row);
}

function getFundingProvenanceByReference(db, provenanceReference) {
  ensureMealRecordFundingProvenanceTable(db);
  const row = db.prepare(
    "SELECT * FROM meal_record_funding_provenance WHERE provenance_reference = ?"
  ).get(provenanceReference);
  return readRow(row);
}

module.exports = {
  ensureMealRecordFundingProvenanceTable,
  attachFundingProvenance,
  getFundingProvenanceByRecordId,
  getFundingProvenanceByReference,
};
