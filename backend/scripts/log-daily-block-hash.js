/**
 * Local Log Script - Daily Block Hash (Ledger Prototype)
 *
 * Prints the most recent (final) block hash for the current day to the
 * terminal. Labeled SIMULATED. For prototype use only - do not publish
 * this value outside the prototype.
 *
 * Run with: node backend/scripts/log-daily-block-hash.js
 */

const { initializePrivateLedger, getAllBlocks, verifyBlockHash } = require("../src/ledger-prototype/block.service");

function logDailyBlockHash() {
  const ledgerDb = initializePrivateLedger();
  const blocks = getAllBlocks();

  if (!blocks.length) {
    console.log("📭 No blocks found in the private ledger.");
    console.log("   Run 'npm run ledger:build-blocks' first.");
    process.exit(1);
  }

  // The final (most recent) block represents "today's" block hash.
  const latest = blocks[blocks.length - 1];
  const blockHashCheck = verifyBlockHash(latest.block_number, ledgerDb);

  const today = new Date().toISOString().split("T")[0];

  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("  LOVEALL LEDGER PROTOTYPE - DAILY BLOCK HASH LOG");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log(`  Date (local):   ${today}`);
  console.log(`  Status:         SIMULATED - prototype only`);
  console.log(`  Block number:   ${latest.block_number}`);
  console.log(`  Block hash:     ${latest.block_hash}`);
  console.log(`  Merkle root:    ${latest.merkle_root}`);
  console.log(`  Previous hash:  ${latest.previous_block_hash}`);
  console.log(`  Events:         ${latest.event_count}`);
  console.log(`  Created at:     ${latest.created_at}`);
  console.log(`  Block hash valid: ${blockHashCheck.valid ? "✅ yes" : "❌ no"}`);
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("");
  console.log("  ⚠️  This value is simulated and must not be published outside the prototype.");
  console.log("");
}

if (require.main === module) {
  logDailyBlockHash();
}

module.exports = { logDailyBlockHash };
