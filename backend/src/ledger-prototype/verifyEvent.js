/**
 * Verify Event in Block Script for Ledger Prototype
 *
 * Generates and verifies the Merkle proof for a selected event.
 *
 * Run with: npm run ledger:verify-event -- EVT-SIM-001
 * Or: node src/ledger-prototype/verifyEvent.js EVT-SIM-001
 */

const { initializeDatabase } = require('./database');
const { getPrivateLedgerDb, closePrivateLedger } = require('./block.service');
const { verifyEventInBlock, generateProofFromBlock } = require('./merkleProof.service');

async function verifyEventScript(eventId) {
  console.log('🔍 LOVEALL LEDGER EVENT VERIFICATION IN BLOCK\n');

  if (!eventId) {
    console.error('Usage: node src/ledger-prototype/verifyEvent.js <eventId>');
    console.error('Example: node src/ledger-prototype/verifyEvent.js EVT-SIM-001');
    process.exit(1);
  }

  // Initialize event database
  initializeDatabase();

  const ledgerDb = getPrivateLedgerDb();

  try {
    // Find which block contains this event
    const blockEvent = ledgerDb.prepare(`
      SELECT block_number FROM ledger_block_events WHERE event_id = ?
    `).get(eventId);

    if (!blockEvent) {
      console.log(`❌ Event ${eventId} not found in any block`);
      console.log('   Run "npm run ledger:build-blocks" first to create blocks');
      process.exit(1);
    }

    const blockNumber = blockEvent.block_number;
    console.log(`Found ${eventId} in Block ${blockNumber}\n`);

    // Verify event in block
    const result = await verifyEventInBlock(eventId, blockNumber, ledgerDb);

    console.log(`Event Verification: ${result.valid ? '✅ VALID' : '❌ INVALID'}`);
    console.log(`Reason: ${result.reason}\n`);

    if (result.proof) {
      console.log('Merkle Proof:');
      console.log(`  Event ID:      ${result.proof.eventId}`);
      console.log(`  Event Hash:    ${result.proof.eventHash}`);
      console.log(`  Leaf Hash:     ${result.proof.leafHash}`);
      console.log(`  Leaf Index:    ${result.proof.leafIndex}`);
      console.log(`  Leaf Count:    ${result.proof.leafCount}`);
      console.log(`  Merkle Root:   ${result.proof.merkleRoot}`);
      console.log(`  Block Number:  ${result.proof.blockNumber}`);
      console.log('\n  Siblings:');
      for (const sibling of result.proof.siblings) {
        console.log(`    ${sibling.position}: ${sibling.hash}`);
      }
    }

    if (result.block) {
      console.log('\nBlock Details:');
      console.log(`  Block Number:  ${result.block.blockNumber}`);
      console.log(`  Merkle Root:   ${result.block.merkleRoot}`);
      console.log(`  Block Hash:    ${result.block.blockHash}`);
    }

    if (!result.valid) {
      console.log(`\n❌ Verification failed at step: ${result.step}`);
      process.exit(1);
    } else {
      console.log('\n✅ EVENT VERIFICATION: PASSED');
    }

  } catch (error) {
    console.error('\n❌ Event verification failed:', error.message);
    process.exit(1);
  } finally {
    // Close database connections
    require('./database').closeDatabase();
    closePrivateLedger();
  }
}

// Run if executed directly
if (require.main === module) {
  const eventId = process.argv[2];
  verifyEventScript(eventId).catch(error => {
    console.error('❌ Script failed:', error);
    process.exit(1);
  });
}

module.exports = { verifyEventScript };