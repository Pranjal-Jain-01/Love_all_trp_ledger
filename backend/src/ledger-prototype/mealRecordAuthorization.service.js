/**
 * Private attribution for meal-record submissions and decisions.
 * Identity values are supplied by authenticated route handlers, never request
 * bodies, and are intentionally omitted from meal-record API serialization.
 */
function ensureMealRecordAuthorizationTable(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS meal_record_authorizations (
      record_id TEXT PRIMARY KEY NOT NULL,
      submitted_by_id TEXT NOT NULL,
      organisation_id TEXT,
      reviewed_by_id TEXT,
      decision TEXT CHECK (decision IN ('approved', 'rejected') OR decision IS NULL),
      reviewed_at TEXT,
      FOREIGN KEY (record_id) REFERENCES meal_records(record_id) ON DELETE CASCADE
    )
  `);

  // Phase 1 attribution rows may exist without organisation ownership. Add the
  // nullable field without assigning values to those historical rows.
  const columns = db.prepare("PRAGMA table_info(meal_record_authorizations)").all();
  if (!columns.some((column) => column.name === "organisation_id")) {
    db.exec("ALTER TABLE meal_record_authorizations ADD COLUMN organisation_id TEXT");
  }
}

function getMealRecordAuthorization(db, recordId) {
  return db.prepare(
    `SELECT submitted_by_id, organisation_id, reviewed_by_id, decision
     FROM meal_record_authorizations WHERE record_id = ?`
  ).get(recordId);
}

function recordMealSubmission(db, recordId, userId, organisationId) {
  db.prepare(
    `INSERT INTO meal_record_authorizations (record_id, submitted_by_id, organisation_id)
     VALUES (?, ?, ?)`
  ).run(recordId, userId, organisationId);
}

function recordMealDecision(db, recordId, userId, decision) {
  db.prepare(
    `UPDATE meal_record_authorizations
     SET reviewed_by_id = ?, decision = ?, reviewed_at = ?
     WHERE record_id = ?`
  ).run(userId, decision, new Date().toISOString(), recordId);
}

module.exports = {
  ensureMealRecordAuthorizationTable,
  getMealRecordAuthorization,
  recordMealSubmission,
  recordMealDecision,
};
