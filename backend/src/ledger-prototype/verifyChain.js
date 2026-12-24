/**
 * Verify Block Chain Script for Ledger Prototype
 *
 * Verifies block numbering, previous hashes, block hashes, and Merkle roots.
 *
 * Run with: npm run ledger:verify-chain
 * Or: node src/ledger-prototype/verifyChain.js
 */

const { initializeDatabase } = require('./database');
const { verifyBlockChain, closePrivateLedger } = require('./block.service');

async function verifyChainScript() {
  console.log('🔗 LOVEALL LEDGER CHAIN VERIFICATION\n');

  // Initialize event database
  initializeDatabase();

  try {
    const result = verifyBlockChain();

    console.log(`Chain Verification: ${result.overall}`);
    console.log(`Total Blocks: ${result.totalBlocks}\n`);

    for (const block of result.blocks) {
      console.log(`Block ${block.blockNumber}: ${block.valid ? '✅ PASS' : '❌ FAIL'}`);

      for (const [check, passed] of Object.entries(block.checks)) {
        const status = passed ? '✅' : '❌';
        console.log(`  ${status} ${check}`);
      }

      if (block.computedHash && block.storedHash) {
        console.log(`  📝 Block Hash: ${block.storedHash} ${block.checks.blockHashReproducible ? '(matches)' : '(MISMATCH!)'}`);
      }

      if (block.computedMerkleRoot && block.storedMerkleRoot) {
        console.log(`  📝 Merkle Root: ${block.storedMerkleRoot} ${block.checks.merkleRootMatches ? '(matches)' : '(MISMATCH!)'}`);
      }

      if (block.merkleError) {
        console.log(`  ❌ Merkle Error: ${block.merkleError}`);
      }

      console.log('');
    }

    if (result.valid) {
      console.log('✅ BLOCK CHAIN: VALID');
    } else {
      console.log('❌ BLOCK CHAIN: INVALID');
      process.exit(1);
    }

  } catch (error) {
    console.error('\n❌ Chain verification failed:', error.message);
    process.exit(1);
  } finally {
    // Close database connections
    require('./database').closeDatabase();
    closePrivateLedger();
  }
}

// Run if executed directly
if (require.main === module) {
  verifyChainScript().catch(error => {
    console.error('❌ Script failed:', error);
    process.exit(1);
  });
}

module.exports = { verifyChainScript };