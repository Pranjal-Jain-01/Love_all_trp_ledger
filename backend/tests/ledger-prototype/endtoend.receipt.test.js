/**
 * End-to-End Ledger Receipt Verification Test
 *
 * Repeatable walk-through of the complete ledger flow using simulated data:
 *  1. Create and commit a simulated event            (Task 1: salted hashing)
 *  2. Build its private block                         (Task 2: Merkle tree + block hash)
 *  3. Finalise the block with both Ed25519 signatures (Task 3: Foundation + Witness)
 *  4. Generate a receipt and verify its Merkle proof
 *  5. Tamper the event record                          -> proof verification fails
 *  6. Tamper the block hash                            -> two-signature finality check fails
 *
 * NOTE: There is no receipt service yet (listed as a future task in the
 * README). The receipt below is assembled from available block / signature /
 * proof data for demonstration purposes only. That gap is recorded in the
 * limitations note alongside this test.
 *
 * Run with: npx jest --runInBand tests/ledger-prototype/endtoend.receipt.test.js
 */

const fs = require('fs');
const path = require('path');

const {
  initializeDatabase,
  closeDatabase,
  getDatabase
} = require('../../src/ledger-prototype/database');
const {
  initializePrivateLedger,
  closePrivateLedger,
  getPrivateLedgerDb,
  buildBlocks,
  getBlock,
  clearAllBlocks
} = require('../../src/ledger-prototype/block.service');
const {
  initializeSignatureTable,
  signBlockAsFoundation,
  signBlockAsWitness,
  verifyBothSignatures,
  checkFinalisationConditions,
  finaliseBlock,
  BLOCK_STATUS
} = require('../../src/ledger-prototype/signature.service');
const { insertEvent, clearAllEvents } = require('../../src/ledger-prototype/eventRepository');
const { generateMerkleProof, verifyMerkleProofAgainstRoot } = require('../../src/ledger-prototype/merkleProof.service');
const { verifyEventHash } = require('../../src/ledger-prototype/eventHash.service');
const { generateKeyPair } = require('../../src/ledger-prototype/generateKeys');

// Test data directory (shared sqlite files - gitignored)
const testDataDir = path.join(__dirname, '..', '..', 'data');

// A fresh simulated event not in the standard seed set
const END2END_EVENT = {
  eventId: 'EVT-SIM-E2E-001',
  organisationRef: 'ORG-SIM-E2E-001',
  sequenceNumber: 99,
  eventType: 'CONTRIBUTION_RECEIVED',
  sourceRecordReference: 'SIM-REC-E2E-001',
  sourceOrigin: 'DOMESTIC',
  fundNature: 'GENERAL',
  receiptType: 'DONATION',
  purposeCategory: 'EDUCATION',
  amount: '50000.00',
  currency: 'INR',
  occurredAt: '2026-12-20T09:00:00.000Z',
  simulated: true
};

let blockNumber = 1;
let receipt = null;
let originalCanonicalEvent = null;
let originalBlockHash = null;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Assembles a receipt from the data available after finalisation.
 * No real receipt service exists yet; this is a demonstration shape.
 */
function buildReceipt(eventId, block, proof, signatures) {
  return {
    receiptId: `RCP-${eventId}-B${block.block_number}`,
    eventId,
    blockNumber: block.block_number,
    blockHash: block.block_hash,
    merkleRoot: block.merkle_root,
    eventHash: proof.eventHash,
    leafIndex: proof.leafIndex,
    leafCount: proof.leafCount,
    proof,
    signatures: {
      foundation: {
        role: signatures.foundation.role,
        fingerprint: signatures.foundation.fingerprint,
        signedBlockHash: signatures.foundation.signedBlockHash
      },
      witness: {
        role: signatures.witness.role,
        fingerprint: signatures.witness.fingerprint,
        signedBlockHash: signatures.witness.signedBlockHash
      }
    },
    createdAt: new Date().toISOString(),
    verified: false
  };
}

/**
 * Verifies the receipt: Merkle proof + both signatures + block finality.
 */
function verifyReceipt(receiptToVerify) {
  const db = getDatabase();
  const block = getBlock(receiptToVerify.blockNumber);

  // 0. Re-verify the event's salted hash: canonical_event + salt -> event_hash.
  //    This is the check that catches a changed committed record.
  const eventRow = db
    .prepare(
      'SELECT canonical_event, salt, event_hash FROM events WHERE event_id = ?'
    )
    .get(receiptToVerify.eventId);

  let eventHashValid = false;
  let eventHashReason = 'no event row';
  if (eventRow) {
    eventHashValid = verifyEventHash(
      eventRow.canonical_event,
      Buffer.from(eventRow.salt, 'hex'),
      eventRow.event_hash
    );
    eventHashReason = eventHashValid ? 'event hash OK' : 'event hash mismatch';
  }

  // 1. Merkle proof against the block's stored root
  const proofResult = verifyMerkleProofAgainstRoot(
    receiptToVerify.proof,
    block.merkle_root
  );

  // 2. Both Ed25519 signatures still valid and from different identities
  const both = verifyBothSignatures(receiptToVerify.blockNumber);

  // 3. Block must be FINAL
  const isFinal = block && block.status === BLOCK_STATUS.FINAL;

  const valid =
    eventHashValid &&
    proofResult.valid &&
    both.bothValid &&
    both.differentIdentities &&
    isFinal;

  return {
    valid,
    blockNumber: receiptToVerify.blockNumber,
    eventHashValid,
    eventHashReason,
    proofValid: proofResult.valid,
    proofReason: proofResult.reason,
    bothValid: both.bothValid,
    differentIdentities: both.differentIdentities,
    isFinal,
    blockStatus: block ? block.status : null,
    reason: valid ? 'Receipt verified OK' : 'Receipt verification failed'
  };
}

/**
 * Returns the stored canonical_event for the end-to-end event.
 */
function storedCanonicalEvent() {
  const db = getDatabase();
  const row = db
    .prepare('SELECT canonical_event FROM events WHERE event_id = ?')
    .get(END2END_EVENT.eventId);
  return row ? row.canonical_event : null;
}

/**
 * Tamper: change the event's amount in the canonical event record.
 * The salt stays the same, so the stored event_hash no longer matches.
 */
function tamperEventRecord() {
  const db = getDatabase();
  const canonical = JSON.parse(storedCanonicalEvent());
  canonical.amount = '99999.99'; // change a financial field
  db.prepare('UPDATE events SET canonical_event = ? WHERE event_id = ?').run(
    JSON.stringify(canonical),
    END2END_EVENT.eventId
  );
  return canonical;
}

/**
 * Restore the original canonical event.
 */
function restoreEventRecord() {
  const db = getDatabase();
  db.prepare('UPDATE events SET canonical_event = ? WHERE event_id = ?').run(
    originalCanonicalEvent,
    END2END_EVENT.eventId
  );
}

/**
 * Tamper: overwrite block 1's block_hash so it no longer matches its header.
 */
function tamperBlockHash() {
  const ledgerDb = getPrivateLedgerDb();
  ledgerDb
    .prepare('UPDATE ledger_blocks SET block_hash = ? WHERE block_number = ?')
    .run('0'.repeat(64), blockNumber);
}

/**
 * Restore block 1's original block hash.
 */
function restoreBlockHash() {
  const ledgerDb = getPrivateLedgerDb();
  ledgerDb
    .prepare('UPDATE ledger_blocks SET block_hash = ? WHERE block_number = ?')
    .run(originalBlockHash, blockNumber);
}

// ---------------------------------------------------------------------------
// Setup / teardown
// ---------------------------------------------------------------------------

beforeAll(() => {
  // Ensure data dir exists (database.js also does this, but be explicit)
  if (!fs.existsSync(testDataDir)) {
    fs.mkdirSync(testDataDir, { recursive: true });
  }

  // Ensure Ed25519 signing keys exist for Foundation + Witness.
  // generateKeyPair loads existing keys when present, so this is safe to rerun.
  generateKeyPair('FOUNDATION');
  generateKeyPair('INDEPENDENT_WITNESS');

  // Initialize databases
  initializeDatabase();
  initializePrivateLedger();
  initializeSignatureTable();

  // Clean state for a repeatable run
  clearAllEvents();
  // Clear signatures first: block_signatures FK-references ledger_blocks,
  // so blocks cannot be deleted while signature rows exist.
  getPrivateLedgerDb().prepare('DELETE FROM block_signatures').run();
  clearAllBlocks();

  // 1. Create and commit a simulated event
  const insertResult = insertEvent(END2END_EVENT);
  expect(insertResult.created).toBe(true);

  // 2. Build private blocks (single event, batchSize 1 -> one block)
  buildBlocks({ batchSize: 1 });

  blockNumber = getBlock(1).block_number;

  // 3. Both simulated signatures over the same block hash
  const foundationSig = signBlockAsFoundation(blockNumber);
  const witnessSig = signBlockAsWitness(blockNumber);

  expect(foundationSig.signedBlockHash).toBe(getBlock(blockNumber).block_hash);
  expect(witnessSig.signedBlockHash).toBe(getBlock(blockNumber).block_hash);

  // 4. Finalise the block
  const finalise = finaliseBlock(blockNumber);
  expect(finalise.success).toBe(true);
  expect(getBlock(blockNumber).status).toBe(BLOCK_STATUS.FINAL);

  // Remember originals for tamper / restore
  originalCanonicalEvent = storedCanonicalEvent();
  originalBlockHash = getBlock(blockNumber).block_hash;

  // 5. Build the receipt from available block / signature / proof data
  const blockEvents = getPrivateLedgerDb()
    .prepare(
      'SELECT event_id, event_hash, leaf_index FROM ledger_block_events WHERE block_number = ? ORDER BY leaf_index'
    )
    .all(blockNumber);

  const proof = generateMerkleProof(
    END2END_EVENT.eventId,
    blockEvents.map(e => ({
      eventId: e.event_id,
      eventHash: e.event_hash,
      sequenceNumber: e.leaf_index + 1
    })),
    blockNumber
  );

  receipt = buildReceipt(
    END2END_EVENT.eventId,
    getBlock(blockNumber),
    proof,
    { foundation: foundationSig, witness: witnessSig }
  );
});

afterAll(() => {
  // Leave the shared SQLite files clean for other test files.
  const ledgerDb = getPrivateLedgerDb();
  ledgerDb.prepare('DELETE FROM block_signatures').run();
  clearAllBlocks();
  clearAllEvents();

  closeDatabase();
  closePrivateLedger();
  // Note: signing-keys/ is left in place (it pre-existed and is shared).
});

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('End-to-End Ledger Receipt Flow', () => {
  test('a valid receipt proof passes before any record change', () => {
    const result = verifyReceipt(receipt);

    expect(result.valid).toBe(true);
    expect(result.proofValid).toBe(true);
    expect(result.bothValid).toBe(true);
    expect(result.differentIdentities).toBe(true);
    expect(result.isFinal).toBe(true);
    expect(result.blockStatus).toBe(BLOCK_STATUS.FINAL);
    expect(result.reason).toBe('Receipt verified OK');
  });

  test('changing the event record makes the receipt proof fail', () => {
    const before = storedCanonicalEvent();

    // Tamper: change a financial field in the committed event
    tamperEventRecord();

    try {
      // Rebuild the proof from the (now inconsistent) block data and verify
      const blockEvents = getPrivateLedgerDb()
        .prepare(
          'SELECT event_id, event_hash, leaf_index FROM ledger_block_events WHERE block_number = ? ORDER BY leaf_index'
        )
        .all(blockNumber);

      const tamperedProof = generateMerkleProof(
        END2END_EVENT.eventId,
        blockEvents.map(e => ({
          eventId: e.event_id,
          eventHash: e.event_hash,
          sequenceNumber: e.leaf_index + 1
        })),
        blockNumber
      );

      const tamperedReceipt = buildReceipt(
        END2END_EVENT.eventId,
        getBlock(blockNumber),
        tamperedProof,
        {
          foundation: {
            role: 'FOUNDATION',
            fingerprint: receipt.signatures.foundation.fingerprint,
            signedBlockHash: receipt.signatures.foundation.signedBlockHash
          },
          witness: {
            role: 'INDEPENDENT_WITNESS',
            fingerprint: receipt.signatures.witness.fingerprint,
            signedBlockHash: receipt.signatures.witness.signedBlockHash
          }
        }
      );

      const result = verifyReceipt(tamperedReceipt);

      // The Merkle proof itself is still valid (it attests to the stored
      // event_hash), but the event's salted hash no longer matches its
      // canonical data, so the receipt as a whole fails.
      expect(result.valid).toBe(false);
      expect(result.eventHashValid).toBe(false);
      expect(result.eventHashReason).toBe('event hash mismatch');
    } finally {
      // Restore the original record so later tests run on a clean state
      restoreEventRecord();
      expect(storedCanonicalEvent()).toBe(before);
    }
  });

  test('a changed block hash cannot pass the two-signature finality check', () => {
    const before = getBlock(blockNumber).block_hash;

    // Tamper: overwrite the stored block hash
    tamperBlockHash();

    // Finalisation conditions must now fail:
    //  - signed_block_hash no longer matches current block hash
    //  - stored block hash no longer matches recomputed header hash
    const conditions = checkFinalisationConditions(blockNumber);

    expect(conditions.canFinalise).toBe(false);
    expect(conditions.checks.sameBlockHash).toBe(false);
    expect(conditions.checks.blockHashMatches).toBe(false);

    // Restore so the database is left clean
    restoreBlockHash();
    expect(getBlock(blockNumber).block_hash).toBe(before);
  });

  test('after restoring, the receipt still verifies', () => {
    const result = verifyReceipt(receipt);
    expect(result.valid).toBe(true);
    expect(result.reason).toBe('Receipt verified OK');
  });
});
