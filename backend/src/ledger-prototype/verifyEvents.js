/**
 * Event Hash Verification Script for Ledger Prototype
 *
 * Verifies the integrity of stored events by recomputing their SHA-256 hashes
 * using the stored canonical events and private salts.
 *
 * Run with: node src/ledger-prototype/verifyEvents.js
 */

const { initializeDatabase } = require('./database');
const { getAllEvents, getEventVerificationData, getEventCount } = require('./eventRepository');
const { verifyEventHash } = require('./eventHash.service');

/**
 * Verifies all events in the database
 * @returns {Object} Verification results
 */
function verifyAllEvents() {
  console.log('🔍 LOVEALL LEDGER EVENT VERIFICATION\n');

  initializeDatabase();

  const totalEvents = getEventCount();

  if (totalEvents === 0) {
    console.log('No events found in database. Run seedEvents.js first.');
    require('./database').closeDatabase();
    return { total: 0, verified: 0, failed: 0, results: [] };
  }

  console.log(`Found ${totalEvents} event(s) in database.\n`);

  const events = getAllEvents();
  let verifiedCount = 0;
  let failedCount = 0;
  const results = [];

  for (const event of events) {
    const eventId = event.eventId;

    // Retrieve verification data (includes private salt)
    const verificationData = getEventVerificationData(eventId);

    if (!verificationData) {
      console.log(`${eventId}  FAIL - Could not retrieve verification data`);
      failedCount++;
      results.push({ eventId, status: 'FAIL', reason: 'Verification data not found' });
      continue;
    }

    // Recompute hash using stored canonical event and salt
    const isValid = verifyEventHash(
      verificationData.canonicalEvent,
      verificationData.salt,
      verificationData.hash
    );

    const status = isValid ? 'PASS' : 'FAIL';
    console.log(`${eventId}  ${status}`);

    if (isValid) {
      verifiedCount++;
    } else {
      failedCount++;
    }

    results.push({ eventId, status });
  }

  // Print summary
  console.log('\n' + '='.repeat(40));
  console.log(`Total Events: ${totalEvents}`);
  console.log(`Verified:     ${verifiedCount}`);
  console.log(`Failed:       ${failedCount}`);
  console.log('='.repeat(40));

  if (failedCount === 0) {
    console.log('\n✅ TASK 1: COMPLETE');
  } else {
    console.log('\n❌ TASK 1: VERIFICATION FAILED');
  }

  // Close database connection
  require('./database').closeDatabase();

  return {
    total: totalEvents,
    verified: verifiedCount,
    failed: failedCount,
    results
  };
}

// Run if executed directly
if (require.main === module) {
  verifyAllEvents();
}

module.exports = { verifyAllEvents };