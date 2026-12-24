const express = require("express");
const router = express.Router();
const {
  initializePrivateLedger,
  getPrivateLedgerDb,
  getBlock,
  getBlockEvents,
  verifyBlockHash,
} = require("../ledger-prototype/block.service");
const {
  generateProofFromBlock,
  verifyMerkleProofAgainstRoot,
} = require("../ledger-prototype/merkleProof.service");
const { getEventById } = require("../ledger-prototype/eventRepository");
const { initializeDatabase: initEventDb } = require("../ledger-prototype/database");

/**
 * Ledger Prototype - Receipt & Daily Block Hash endpoints.
 *
 * These endpoints serve prototype-only, simulated ledger data. They never
 * expose raw events, private salts, or any field-activity verification.
 * A receipt proves ledger inclusion of a simulated event only.
 */

// Find the block number that contains a given event
function findBlockNumberForEvent(eventId) {
  const ledgerDb = getPrivateLedgerDb();
  const row = ledgerDb
    .prepare("SELECT block_number FROM ledger_block_events WHERE event_id = ?")
    .get(eventId);
  return row ? row.block_number : null;
}

// Build a receipt for a simulated event: receipt ID, Merkle proof, block info.
function buildReceipt(eventId) {
  initEventDb();
  const ledgerDb = initializePrivateLedger();

  const blockNumber = findBlockNumberForEvent(eventId);
  if (!blockNumber) {
    return null;
  }

  // Public event representation only (no salt, no raw canonical JSON)
  const event = getEventById(eventId);
  if (!event) {
    return null;
  }

  const block = getBlock(blockNumber);
  const blockEvents = getBlockEvents(blockNumber);

  const proof = generateProofFromBlock(eventId, blockNumber, ledgerDb);

  // A verifier checks the Merkle proof against the block's stored root and
  // confirms the block hash is reproducible from its header. No salt or raw
  // event is needed - this proves ledger inclusion only.
  const proofCheck = verifyMerkleProofAgainstRoot(proof, block.merkle_root);
  const blockHashCheck = verifyBlockHash(blockNumber, ledgerDb);

  const receiptId = `RCPT-${eventId}-b${blockNumber}`;

  return {
    receiptId,
    eventId,
    simulated: true,
    verified: !!(
      proofCheck.valid && blockHashCheck.valid
    ),
    verificationNote:
      "Prototype only. Proves ledger inclusion of this simulated event; does not independently verify field activity or spending.",
    block: {
      blockNumber: block.block_number,
      blockVersion: block.block_version,
      createdAt: block.created_at,
      eventCount: block.event_count,
      merkleRoot: block.merkle_root,
      previousBlockHash: block.previous_block_hash,
      blockHash: block.block_hash,
      hashAlgorithm: block.hash_algorithm,
      pairingRule: block.pairing_rule,
      blockHashValid: blockHashCheck.valid,
    },
    eventsInBlock: blockEvents.map((e) => ({
      eventId: e.event_id,
      eventHash: e.event_hash,
      leafIndex: e.leaf_index,
    })),
    proof,
  };
}

// Daily block hash: the most recent (final) block's hash for today, labeled simulated.
function getDailyBlockHash() {
  const ledgerDb = initializePrivateLedger();
  const blocks = ledgerDb
    .prepare("SELECT * FROM ledger_blocks ORDER BY block_number DESC LIMIT 1")
    .all();

  if (!blocks.length) {
    return null;
  }

  const block = blocks[0];
  const blockHashCheck = verifyBlockHash(block.block_number, ledgerDb);

  return {
    label: "Daily block hash (prototype, SIMULATED)",
    blockNumber: block.block_number,
    blockHash: block.block_hash,
    merkleRoot: block.merkle_root,
    eventCount: block.event_count,
    createdAt: block.created_at,
    simulated: true,
    blockHashValid: blockHashCheck.valid,
    note:
      "Prototype only. Labelled simulated; do not publish outside the prototype.",
  };
}

// GET /api/prototype-ledger/receipt/:eventId
router.get("/receipt/:eventId", (req, res) => {
  try {
    const receipt = buildReceipt(req.params.eventId);
    if (!receipt) {
      return res.status(404).json({
        error: "Receipt not found",
        message: `No block contains event ${req.params.eventId}.`,
      });
    }
    res.json(receipt);
  } catch (error) {
    res.status(500).json({ error: "Receipt generation failed", message: error.message });
  }
});

// GET /api/prototype-ledger/daily-block-hash
router.get("/daily-block-hash", (req, res) => {
  try {
    const daily = getDailyBlockHash();
    if (!daily) {
      return res.status(404).json({
        error: "No daily block hash available",
        message: "No blocks found in the private ledger.",
      });
    }
    res.json(daily);
  } catch (error) {
    res
      .status(500)
      .json({ error: "Daily block hash lookup failed", message: error.message });
  }
});

module.exports = router;
