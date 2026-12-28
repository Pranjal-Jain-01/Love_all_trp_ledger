/**
 * Seed Script for Simulated Meal Distribution Records
 *
 * Loads simulated meal records from mealRecords.fixture.json into a
 * dedicated meal_records table in the local SQLite database.
 * All values are invented test data. No real personal data or photographs.
 *
 * Run with: node src/ledger-prototype/seedMealRecords.js
 */

const fs = require('fs');
const path = require('path');
const db = require('./database');

const FIXTURE_JSON_PATH = path.join(__dirname, 'mealRecords.fixture.json');

function loadFixture() {
  const raw = fs.readFileSync(FIXTURE_JSON_PATH, 'utf8');
  return JSON.parse(raw);
}

/**
 * Creates the meal_records table if it doesn't exist.
 * Personal details are stored in a separate JSON column from public totals.
 */
function initializeMealRecordsTable() {
  const database = db.getDatabase();
  database.exec(`
    CREATE TABLE IF NOT EXISTS meal_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      record_id TEXT NOT NULL UNIQUE,
      job_id TEXT NOT NULL,
      qr_code TEXT,
      time TEXT NOT NULL,
      location TEXT NOT NULL,
      meal_count INTEGER NOT NULL,
      photo_asset TEXT,
      approval_state TEXT NOT NULL CHECK (approval_state IN ('pending', 'approved', 'rejected')),
      personal_details TEXT NOT NULL,   -- JSON: contactName, contactPhone, contactEmail, organization
      public_totals TEXT NOT NULL,      -- JSON: mealsServed, date
      notes TEXT,
      correction_eligible INTEGER DEFAULT 0,
      erasure_eligible INTEGER DEFAULT 0,
      simulated INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_meal_records_approval ON meal_records(approval_state);
    CREATE INDEX IF NOT EXISTS idx_meal_records_record_id ON meal_records(record_id);
  `);
}

/**
 * Corrects the personal details of a meal record by record_id.
 * Returns true if a record was updated.
 */
function correctPersonalDetails(recordId, newPersonalDetails) {
  const database = db.getDatabase();
  const personalDetailsJson = JSON.stringify(newPersonalDetails);
  const result = database.prepare(
    'UPDATE meal_records SET personal_details = ? WHERE record_id = ?'
  ).run(personalDetailsJson, recordId);
  return result.changes > 0;
}

/**
 * Erases the personal details of a meal record by record_id.
 * Replaces personal details with an erased marker. Public totals are preserved.
 * Returns true if a record was updated.
 */
function erasePersonalDetails(recordId) {
  const database = db.getDatabase();
  const erased = JSON.stringify({
    contactName: '[ERASED]',
    contactPhone: '[ERASED]',
    contactEmail: '[ERASED]',
    organization: '[ERASED]',
    erasedAt: new Date().toISOString()
  });
  const result = database.prepare(
    'UPDATE meal_records SET personal_details = ? WHERE record_id = ?'
  ).run(erased, recordId);
  return result.changes > 0;
}

/**
 * Gets a meal record by record_id, parsing JSON columns back to objects.
 */
function getMealRecord(recordId) {
  const database = db.getDatabase();
  const row = database.prepare(
    'SELECT * FROM meal_records WHERE record_id = ?'
  ).get(recordId);

  if (!row) return null;

  return {
    ...row,
    personal_details: JSON.parse(row.personal_details),
    public_totals: JSON.parse(row.public_totals)
  };
}

/**
 * Gets all meal records, optionally filtered by approval state.
 */
function getAllMealRecords(approvalState) {
  const database = db.getDatabase();
  let rows;
  if (approvalState) {
    rows = database.prepare(
      'SELECT * FROM meal_records WHERE approval_state = ? ORDER BY time'
    ).all(approvalState);
  } else {
    rows = database.prepare(
      'SELECT * FROM meal_records ORDER BY time'
    ).all();
  }

  return rows.map(row => ({
    ...row,
    personal_details: JSON.parse(row.personal_details),
    public_totals: JSON.parse(row.public_totals)
  }));
}

/**
 * Clears all meal records (for testing/reset).
 */
function clearAllMealRecords() {
  db.assertSafeToResetDatabase();
  const database = db.getDatabase();
  const result = database.prepare('DELETE FROM meal_records').run();
  return result.changes;
}

function seedMealRecords() {
  console.log('🌱 Seeding simulated meal distribution records...\n');

  initializeMealRecordsTable();

  const fixture = loadFixture();
  const records = fixture.records;

  let inserted = 0;
  let skipped = 0;

  for (const record of records) {
    try {
      const existing = db.getDatabase().prepare(
        'SELECT record_id FROM meal_records WHERE record_id = ?'
      ).get(record.recordId);

      if (existing) {
        console.log(`⏭️  Skipped (already exists): ${record.recordId}`);
        skipped++;
        continue;
      }

      db.getDatabase().prepare(`
        INSERT INTO meal_records (
          record_id, job_id, qr_code, time, location, meal_count,
          photo_asset, approval_state, personal_details, public_totals,
          notes, correction_eligible, erasure_eligible, simulated
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        record.recordId,
        record.jobId,
        record.qrCode,
        record.time,
        record.location,
        record.mealCount,
        record.photoAsset,
        record.approvalState,
        JSON.stringify(record.personalDetails),
        JSON.stringify(record.publicTotals),
        record.notes,
        record.correctionEligible ? 1 : 0,
        record.erasureEligible ? 1 : 0,
        1
      );

      console.log(`✅ Inserted: ${record.recordId} | ${record.approvalState} | ${record.mealCount} meals | ${record.location}`);
      inserted++;
    } catch (error) {
      console.error(`❌ Failed to insert ${record.recordId}:`, error.message);
      process.exit(1);
    }
  }

  console.log(`\n📊 Seeding Summary:`);
  console.log(`   Records inserted: ${inserted}`);
  console.log(`   Records skipped:  ${skipped}`);
  console.log(`   Total records:    ${inserted + skipped}`);

  const approvalCounts = {};
  for (const r of records) {
    approvalCounts[r.approvalState] = (approvalCounts[r.approvalState] || 0) + 1;
  }
  console.log(`   By approval state:`, JSON.stringify(approvalCounts));

  console.log(`\n✅ Meal record seeding complete!`);
  db.closeDatabase();
}

if (require.main === module) {
  try {
    seedMealRecords();
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

module.exports = {
  seedMealRecords,
  loadFixture,
  initializeMealRecordsTable,
  correctPersonalDetails,
  erasePersonalDetails,
  getMealRecord,
  getAllMealRecords,
  clearAllMealRecords
};
