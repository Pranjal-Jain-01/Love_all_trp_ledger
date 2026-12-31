const crypto = require('crypto');
const { insertEvent } = require('./eventRepository');
const blockService = require('./block.service');
const fundingProvenance = require('./mealRecordFundingProvenance.service');

const COMMITMENT_TABLE = 'meal_record_ledger_commitments';

function ensureMealRecordCommitmentTable(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS ${COMMITMENT_TABLE} (
      record_id TEXT PRIMARY KEY NOT NULL,
      event_id TEXT NOT NULL UNIQUE,
      commitment_state TEXT NOT NULL CHECK (commitment_state IN ('pending', 'committed')),
      created_at TEXT NOT NULL,
      committed_at TEXT,
      FOREIGN KEY (record_id) REFERENCES meal_records(record_id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_meal_record_commitments_state
      ON ${COMMITMENT_TABLE}(commitment_state);
  `);
}

function getMealLedgerEventId(recordId) {
  if (typeof recordId !== 'string' || recordId.trim() === '') {
    throw new Error('A meal record identity is required');
  }
  const digest = crypto.createHash('sha256').update(`loveall-meal-record-v1\0${recordId}`).digest('hex');
  return `MEAL-EVT-${digest}`;
}

function createPendingMealRecordCommitment(db, meal, organisationId) {
  if (!meal || !meal.record_id || !Number.isInteger(meal.meal_count) || meal.meal_count < 0) {
    throw new Error('Approved meal record is missing canonical event data');
  }
  const eventId = getMealLedgerEventId(meal.record_id);
  const now = new Date().toISOString();
  const provenance = fundingProvenance.getFundingProvenanceByRecordId(db, meal.record_id);
  if (provenance && !provenance.hashValid) {
    throw new Error('Meal record funding provenance snapshot is invalid');
  }

  db.prepare(`
    INSERT INTO ${COMMITMENT_TABLE} (record_id, event_id, commitment_state, created_at)
    VALUES (?, ?, 'pending', ?)
    ON CONFLICT(record_id) DO NOTHING
  `).run(meal.record_id, eventId, now);

  const commitment = db.prepare(
    `SELECT event_id, commitment_state FROM ${COMMITMENT_TABLE} WHERE record_id = ?`
  ).get(meal.record_id);
  if (!commitment || commitment.event_id !== eventId) {
    throw new Error('Meal record already has a conflicting ledger event reference');
  }

  const event = {
    eventId,
    organisationRef: organisationId,
    sequenceNumber: meal.id,
    eventType: 'MEAL_DISTRIBUTION_VERIFIED',
    sourceRecordReference: eventId,
    occurredAt: meal.time,
    simulated: true,
    mealCount: meal.meal_count,
    ...(provenance ? {
      fundingProvenanceReference: provenance.provenanceReference,
      fundingProvenanceHash: provenance.provenanceHash,
    } : {}),
  };
  insertEvent(event, db);
  return commitment;
}

function getCommitment(db, recordId) {
  return db.prepare(`
    SELECT c.record_id, c.event_id, c.commitment_state, m.approval_state,
           a.organisation_id, a.decision
    FROM ${COMMITMENT_TABLE} AS c
    INNER JOIN meal_records AS m ON m.record_id = c.record_id
    INNER JOIN meal_record_authorizations AS a ON a.record_id = c.record_id
    WHERE c.record_id = ?
  `).get(recordId);
}

function commitMealRecordLedger(db, recordId) {
  try {
    const commitment = getCommitment(db, recordId);
    if (!commitment) throw new Error('No ledger commitment is available for this meal record');
    if (commitment.approval_state !== 'approved' || commitment.decision !== 'approved') {
      throw new Error('Only an approved meal record can be committed');
    }

    const blockCommitment = blockService.appendEventToLedger(commitment.event_id);
    if (commitment.commitment_state !== 'committed') {
      const result = db.prepare(`
        UPDATE ${COMMITMENT_TABLE}
        SET commitment_state = 'committed', committed_at = ?
        WHERE record_id = ? AND event_id = ? AND commitment_state = 'pending'
      `).run(new Date().toISOString(), recordId, commitment.event_id);
      if (result.changes === 0) {
        const latest = db.prepare(
          `SELECT commitment_state FROM ${COMMITMENT_TABLE} WHERE record_id = ? AND event_id = ?`
        ).get(recordId, commitment.event_id);
        if (latest?.commitment_state !== 'committed') {
          throw new Error('Ledger event was committed but its outbox state could not be updated');
        }
      }
    }

    return { state: 'committed', eventId: commitment.event_id, ...blockCommitment };
  } catch (error) {
    error.ledgerCommitmentPending = true;
    throw error;
  }
}

function reconcilePendingMealRecordCommitments(db, organisationId) {
  const rows = db.prepare(`
    SELECT m.id, m.record_id, m.time, m.meal_count, m.photo_asset,
           a.organisation_id, c.commitment_state
    FROM meal_records AS m
    INNER JOIN meal_record_authorizations AS a ON a.record_id = m.record_id
    LEFT JOIN ${COMMITMENT_TABLE} AS c ON c.record_id = m.record_id
    WHERE m.approval_state = 'approved'
      AND m.photo_asset IS NOT NULL
      AND a.decision = 'approved'
      AND a.submitted_by_id IS NOT NULL
      AND a.organisation_id = ?
      AND (c.record_id IS NULL OR c.commitment_state = 'pending')
    ORDER BY m.created_at, m.record_id
  `).all(organisationId);

  let committed = 0;
  let failed = 0;
  for (const row of rows) {
    try {
      if (!row.commitment_state) {
        const create = db.transaction(() => {
          const latest = db.prepare(
            `SELECT id, record_id, time, meal_count, approval_state, photo_asset
             FROM meal_records WHERE record_id = ?`
          ).get(row.record_id);
          const attribution = db.prepare(
            `SELECT organisation_id, decision FROM meal_record_authorizations WHERE record_id = ?`
          ).get(row.record_id);
          if (!latest || latest.approval_state !== 'approved' || !latest.photo_asset ||
              attribution?.decision !== 'approved' || attribution.organisation_id !== organisationId) {
            return false;
          }
          createPendingMealRecordCommitment(db, latest, organisationId);
          return true;
        });
        if (!create.immediate()) continue;
      }
      commitMealRecordLedger(db, row.record_id);
      committed += 1;
    } catch (error) {
      failed += 1;
    }
  }
  return { attempted: rows.length, committed, failed };
}

module.exports = {
  ensureMealRecordCommitmentTable,
  getMealLedgerEventId,
  createPendingMealRecordCommitment,
  commitMealRecordLedger,
  reconcilePendingMealRecordCommitments
};
