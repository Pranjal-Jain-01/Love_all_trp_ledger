/**
 * Sign Block Script for Ledger Prototype - Task 3
 *
 * Signs blocks using Foundation and/or Witness identities.
 *
 * Usage:
 *   node src/ledger-prototype/signBlock.js <blockNumber> [foundation|witness|both]
 *
 * Examples:
 *   node src/ledger-prototype/signBlock.js 1 foundation
 *   node src/ledger-prototype/signBlock.js 1 witness
 *   node src/ledger-prototype/signBlock.js 1 both
 */

const { initializeDatabase } = require('./database');
const {
  initializePrivateLedger,
  closePrivateLedger,
  getBlock,
  getAllBlocks
} = require('./block.service');
const {
  initializeSignatureTable,
  signBlockAsFoundation,
  signBlockAsWitness,
  verifyBothSignatures,
  finaliseBlock,
  getBlockStatus,
  SIGNER_ROLES
} = require('./signature.service');

async function signBlockScript() {
  const args = process.argv.slice(2);

  if (args.length < 1) {
    console.log('Usage: node signBlock.js <blockNumber> [foundation|witness|both]');
    console.log('Example: node signBlock.js 1 both');
    process.exit(1);
  }

  const blockNumber = parseInt(args[0], 10);
  const signer = args[1] || 'both';

  if (isNaN(blockNumber) || blockNumber < 1) {
    console.error('❌ Invalid block number');
    process.exit(1);
  }

  console.log('✍️  LOVEALL LEDGER - BLOCK SIGNING (Task 3)\n');

  try {
    // Initialize databases
    initializeDatabase();
    initializePrivateLedger();
    initializeSignatureTable();

    // Check block exists
    const block = getBlock(blockNumber);
    if (!block) {
      console.error(`❌ Block ${blockNumber} not found. Available blocks:`);
      const blocks = getAllBlocks();
      blocks.forEach(b => console.log(`   Block ${b.block_number}: ${b.block_hash.substring(0, 16)}...`));
      process.exit(1);
    }

    console.log(`📦 Block ${blockNumber}:`);
    console.log(`   Hash: ${block.block_hash}`);
    console.log(`   Status: ${block.status || 'PENDING_SIGNATURES'}`);
    console.log(`   Events: ${block.event_count}`);
    console.log('');

    let result;

    switch (signer.toLowerCase()) {
      case 'foundation':
        console.log('🏛️  Signing as Foundation Signer...\n');
        result = signBlockAsFoundation(blockNumber);
        console.log('');
        break;

      case 'witness':
        console.log('👁️  Signing as Independent Witness...\n');
        result = signBlockAsWitness(blockNumber);
        console.log('');
        break;

      case 'both':
        console.log('🏛️  Signing as Foundation Signer...\n');
        result = signBlockAsFoundation(blockNumber);
        console.log('');

        console.log('👁️  Signing as Independent Witness...\n');
        result = signBlockAsWitness(blockNumber);
        console.log('');

        // Verify both signatures
        console.log('🔍 Verifying both signatures...\n');
        const verification = verifyBothSignatures(blockNumber);
        console.log(`   Foundation: ${verification.foundation.valid ? '✅ VALID' : '❌ INVALID'}`);
        console.log(`   Witness:    ${verification.witness.valid ? '✅ VALID' : '❌ INVALID'}`);
        console.log(`   Different identities: ${verification.differentIdentities ? '✅ YES' : '❌ NO'}`);
        console.log('');

        // Attempt finalisation
        console.log('🏁 Attempting block finalisation...\n');
        const finalisation = finaliseBlock(blockNumber);
        if (finalisation.success) {
          console.log(`✅ Block ${blockNumber} is now FINAL!`);
        } else {
          console.log(`❌ Finalisation failed: ${finalisation.reason}`);
        }
        break;

      default:
        console.error('❌ Invalid signer. Use: foundation, witness, or both');
        process.exit(1);
    }

    // Show final status
    console.log('\n📋 BLOCK STATUS:');
    const status = getBlockStatus(blockNumber);
    console.log(`   Block: ${status.blockNumber}`);
    console.log(`   Hash: ${status.blockHash}`);
    console.log(`   Status: ${status.statusLabel} (DB: ${status.blockStatus})`);
    console.log('   Signatures:');
    status.signatures.forEach(sig => {
      console.log(`     ${sig.role}: ${sig.verificationStatus} (${sig.fingerprint}) - ${sig.signature}`);
    });

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    process.exit(1);
  } finally {
    // Close database connections
    require('./database').closeDatabase();
    closePrivateLedger();
  }
}

// Run if executed directly
if (require.main === module) {
  signBlockScript().catch(error => {
    console.error('❌ Script failed:', error);
    process.exit(1);
  });
}

module.exports = { signBlockScript };