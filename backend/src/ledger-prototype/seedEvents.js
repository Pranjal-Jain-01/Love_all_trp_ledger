/**
 * Seed Script for Ledger Prototype
 *
 * Inserts at least three simulated financial events into the local SQLite database.
 * Uses synthetic data only - no real donor names, emails, or personal information.
 *
 * Run with: node src/ledger-prototype/seedEvents.js
 */

const { initializeDatabase } = require('./database');
const { insertEvent } = require('./eventRepository');

/**
 * Simulated events to seed
 * All data is synthetic and clearly marked as simulated
 */
const SIMULATED_EVENTS = [
  // Event 1
  {
    eventId: 'EVT-SIM-001',
    organisationRef: 'ORG-SIM-001',
    sequenceNumber: 1,
    eventType: 'CONTRIBUTION_RECEIVED',
    sourceRecordReference: 'SIM-REC-001',
    sourceOrigin: 'DOMESTIC',
    fundNature: 'GENERAL',
    receiptType: 'DONATION',
    purposeCategory: 'EDUCATION',
    amount: '50000.00',
    currency: 'INR',
    occurredAt: '2026-12-19T10:00:00.000Z',
    simulated: true
  },
  // Event 2
  {
    eventId: 'EVT-SIM-002',
    organisationRef: 'ORG-SIM-001',
    sequenceNumber: 2,
    eventType: 'CONTRIBUTION_RECEIVED',
    sourceRecordReference: 'SIM-REC-002',
    sourceOrigin: 'DOMESTIC',
    fundNature: 'GENERAL',
    receiptType: 'CSR',
    purposeCategory: 'HEALTHCARE',
    amount: '75000.00',
    currency: 'INR',
    occurredAt: '2026-12-19T11:30:00.000Z',
    simulated: true
  },
  // Event 3
  {
    eventId: 'EVT-SIM-003',
    organisationRef: 'ORG-SIM-001',
    sequenceNumber: 3,
    eventType: 'CONTRIBUTION_RECEIVED',
    sourceRecordReference: 'SIM-REC-003',
    sourceOrigin: 'DOMESTIC',
    fundNature: 'CORPUS',
    receiptType: 'DONATION',
    purposeCategory: 'FOOD',
    amount: '25000.00',
    currency: 'INR',
    occurredAt: '2026-12-19T14:15:00.000Z',
    simulated: true
  }
];

/**
 * Seeds the simulated events into the database
 * Idempotent: rerunning will not create duplicates
 */
async function seedEvents() {
  console.log('🌱 Starting ledger prototype event seeding...\n');

  // Initialize database
  initializeDatabase();

  let insertedCount = 0;
  let skippedCount = 0;

  for (const event of SIMULATED_EVENTS) {
    try {
      const result = insertEvent(event);

      if (result.created) {
        console.log(`✅ Inserted: ${result.eventId} | Hash: ${result.hash.substring(0, 16)}...`);
        insertedCount++;
      } else {
        console.log(`⏭️  Skipped (already exists): ${result.eventId}`);
        skippedCount++;
      }
    } catch (error) {
      console.error(`❌ Failed to insert ${event.eventId}:`, error.message);
      process.exit(1);
    }
  }

  console.log(`\n📊 Seeding Summary:`);
  console.log(`   Events inserted: ${insertedCount}`);
  console.log(`   Events skipped (already exist): ${skippedCount}`);
  console.log(`   Total events in database: ${insertedCount + skippedCount}`);
  console.log(`\n✅ Seeding complete!`);

  // Close database connection
  require('./database').closeDatabase();
}

// Run if executed directly
if (require.main === module) {
  seedEvents().catch(error => {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  });
}

module.exports = { seedEvents, SIMULATED_EVENTS };