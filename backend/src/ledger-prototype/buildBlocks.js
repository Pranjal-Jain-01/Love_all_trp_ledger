/**
 * Build Blocks Script for Ledger Prototype
 *
 * Builds at least two linked private blocks using the existing simulated events.
 *
 * Run with: npm run ledger:build-blocks
 * Or: node src/ledger-prototype/buildBlocks.js
 */

const { initializeDatabase } = require('./database');
const { buildBlocks, closePrivateLedger } = require('./block.service');

async function buildBlocksScript() {
  console.log('🧱 LOVEALL LEDGER BLOCK BUILDER\n');

  // Initialize event database
  initializeDatabase();

  try {
    // Build blocks (batch size 2: Block 1 gets EVT-SIM-001, EVT-SIM-002; Block 2 gets EVT-SIM-003)
    const blocks = buildBlocks({ batchSize: 2 });

    console.log(`\n📊 Block Building Summary:`);
    console.log(`   Blocks created: ${blocks.length}`);
    console.log(`   Total blocks in ledger: ${blocks.length > 0 ? blocks[blocks.length - 1].blockNumber : 0}`);

    if (blocks.length > 0) {
      for (const block of blocks) {
        console.log(`\n   Block ${block.blockNumber}:`);
        console.log(`     Events: ${block.events.join(', ')}`);
        console.log(`     Event Count: ${block.eventCount}`);
        console.log(`     Merkle Root: ${block.merkleRoot}`);
        console.log(`     Previous Hash: ${block.previousBlockHash}`);
        console.log(`     Block Hash:  ${block.blockHash}`);
      }
    }

    console.log('\n✅ Block building complete!');

  } catch (error) {
    console.error('\n❌ Block building failed:', error.message);
    process.exit(1);
  } finally {
    // Close database connections
    require('./database').closeDatabase();
    closePrivateLedger();
  }
}

// Run if executed directly
if (require.main === module) {
  buildBlocksScript().catch(error => {
    console.error('❌ Script failed:', error);
    process.exit(1);
  });
}

module.exports = { buildBlocksScript };