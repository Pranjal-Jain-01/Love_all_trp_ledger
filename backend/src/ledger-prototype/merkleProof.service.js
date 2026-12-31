/**
 * Merkle Proof Service for Ledger Prototype
 *
 * Generates and verifies Merkle proofs for events within blocks.
 * Uses the Merkle tree service for core tree operations.
 */

const { buildMerkleTree, getProofSiblings, verifyMerkleProof, computeLeafHash } = require('./merkleTree.service');
const { getEventVerificationData, getAllEvents } = require('./eventRepository');
const { initializeDatabase: initEventDb } = require('./database');
const { verifyEventHash } = require('./eventHash.service');

/**
 * Generates a Merkle proof for a specific event within a set of events
 *
 * @param {string} eventId - Event ID to generate proof for
 * @param {Array<Object>} events - Array of { eventId, eventHash, sequenceNumber }
 * @param {number} blockNumber - Block number reference
 * @returns {Object} Merkle proof object
 */
function generateMerkleProof(eventId, events, blockNumber) {
  // Find the target event
  const targetEvent = events.find(e => e.eventId === eventId);
  if (!targetEvent) {
    throw new Error(`Event ${eventId} not found in event list`);
  }

  // Build Merkle tree
  const merkleTree = buildMerkleTree(events);

  // Find leaf index
  const leafIndex = merkleTree.leaves.findIndex(l => l.eventId === eventId);
  if (leafIndex === -1) {
    throw new Error(`Event ${eventId} not found in Merkle tree leaves`);
  }

  // Get proof siblings
  const siblings = getProofSiblings(merkleTree, leafIndex);

  // Build proof object
  const proof = {
    eventId: targetEvent.eventId,
    eventHash: targetEvent.eventHash,
    leafHash: merkleTree.leaves[leafIndex].leafHash,
    leafIndex,
    leafCount: merkleTree.leafCount,
    siblings,
    merkleRoot: merkleTree.merkleRoot,
    blockNumber,
    hashAlgorithm: 'SHA-256',
    pairingRule: 'duplicate-last-if-odd',
    domainSeparation: {
      leaf: '0x00',
      parent: '0x01'
    }
  };

  return proof;
}

/**
 * Verifies a Merkle proof against an expected Merkle root
 * Does not trust the root inside the proof - compares against provided root
 * Also verifies that the eventHash in the proof produces the correct leafHash
 *
 * @param {Object} proof - Proof object from generateMerkleProof
 * @param {string} expectedMerkleRoot - Expected Merkle root to verify against
 * @returns {Object} Verification result { valid: boolean, reason: string }
 */
function verifyMerkleProofAgainstRoot(proof, expectedMerkleRoot) {
  try {
    if (!proof || typeof proof !== 'object' || Array.isArray(proof)) {
      return { valid: false, reason: 'Invalid proof: not an object' };
    }
    if (typeof expectedMerkleRoot !== 'string' || !/^[0-9a-f]{64}$/.test(expectedMerkleRoot)) {
      return { valid: false, reason: 'Expected Merkle root has invalid encoding' };
    }
    if (proof.merkleRoot !== expectedMerkleRoot) {
      return { valid: false, reason: 'Proof Merkle root does not match expected root' };
    }

    // Preserve the existing domain-separated SHA-256 leaf construction.
    const expectedLeafHash = computeLeafHash(proof.eventHash);
    if (expectedLeafHash !== proof.leafHash) {
      return { valid: false, reason: 'Event hash in proof does not match leaf hash' };
    }
    return verifyMerkleProof(proof);
  } catch (error) {
    return { valid: false, reason: 'Merkle proof contains malformed cryptographic input' };
  }
}

/**
 * High-level verification: verifies an event in a specific block
 * This retrieves the original event from Task 1 database, recomputes its hash,
 * gets the proof from the private ledger, and verifies against the block's Merkle root.
 *
 * @param {string} eventId - Event ID to verify
 * @param {number} blockNumber - Block number to verify against
 * @param {Object} privateLedgerDb - Private ledger database instance (from block.service)
 * @returns {Object} Verification result with details
 */
async function verifyEventInBlock(eventId, blockNumber, privateLedgerDb) {
  // Initialize event database if needed
  initEventDb();

  // 1. Retrieve original event from Task 1 database
  const verificationData = getEventVerificationData(eventId);
  if (!verificationData) {
    return {
      valid: false,
      reason: `Event ${eventId} not found in event database`,
      step: 'event_retrieval'
    };
  }

  // 2. Recompute salted hash using stored salt
  const hashMatches = verifyEventHash(
    verificationData.canonicalEvent,
    verificationData.salt,
    verificationData.hash
  );

  if (!hashMatches) {
    return {
      valid: false,
      reason: 'Event hash verification failed: stored event data or salt modified',
      step: 'event_hash_verification'
    };
  }

  // 3. Retrieve event hash and position from private ledger
  const blockEvents = privateLedgerDb.prepare(`
    SELECT event_id, event_hash, leaf_index
    FROM ledger_block_events
    WHERE block_number = ?
    ORDER BY leaf_index
  `).all(blockNumber);

  if (blockEvents.length === 0) {
    return {
      valid: false,
      reason: `Block ${blockNumber} not found or has no events`,
      step: 'block_retrieval'
    };
  }

  const targetBlockEvent = blockEvents.find(e => e.event_id === eventId);
  if (!targetBlockEvent) {
    return {
      valid: false,
      reason: `Event ${eventId} not found in block ${blockNumber}`,
      step: 'block_event_retrieval'
    };
  }

  // 4. Verify stored event hash matches recomputed hash
  if (targetBlockEvent.event_hash !== verificationData.hash) {
    return {
      valid: false,
      reason: 'Event hash in private ledger does not match recomputed event hash',
      step: 'hash_consistency'
    };
  }

  // 5. Get block's Merkle root and other details
  const block = privateLedgerDb.prepare(`
    SELECT block_number, merkle_root, block_hash FROM ledger_blocks WHERE block_number = ?
  `).get(blockNumber);

  if (!block) {
    return {
      valid: false,
      reason: `Block ${blockNumber} not found in ledger`,
      step: 'block_root_retrieval'
    };
  }

  // 6. Reconstruct proof from block events and verify
  const eventsForProof = blockEvents.map(e => ({
    eventId: e.event_id,
    eventHash: e.event_hash,
    sequenceNumber: e.leaf_index + 1 // Use leaf_index + 1 as sequence for ordering
  }));

  const proof = generateMerkleProof(eventId, eventsForProof, blockNumber);

  // 7. Verify proof against stored block's Merkle root
  const proofVerification = verifyMerkleProofAgainstRoot(proof, block.merkle_root);

  if (!proofVerification.valid) {
    return {
      valid: false,
      reason: `Merkle proof verification failed: ${proofVerification.reason}`,
      step: 'merkle_proof_verification',
      proof
    };
  }

  // 8. Verify block hash integrity
  const blockHashValid = verifyBlockHash(blockNumber, privateLedgerDb);
  if (!blockHashValid.valid) {
    return {
      valid: false,
      reason: `Block hash verification failed: ${blockHashValid.reason}`,
      step: 'block_hash_verification'
    };
  }

  return {
    valid: true,
    reason: 'Event successfully verified in block',
    proof,
    block: {
      blockNumber: block.block_number,
      merkleRoot: block.merkle_root,
      blockHash: block.block_hash
    }
  };
}

/**
 * Verifies a block's hash matches its canonical header
 * Internal helper - uses block.service's verifyBlockHash when available
 *
 * @param {number} blockNumber - Block number
 * @param {Object} privateLedgerDb - Database instance
 * @returns {Object} Verification result
 */
function verifyBlockHash(blockNumber, privateLedgerDb) {
  const block = privateLedgerDb.prepare(`
    SELECT block_number, block_version, created_at, event_count,
           merkle_root, previous_block_hash, block_hash, hash_algorithm, pairing_rule
    FROM ledger_blocks WHERE block_number = ?
  `).get(blockNumber);

  if (!block) {
    return { valid: false, reason: 'Block not found' };
  }

  // Recompute block hash from header
  const { computeBlockHash } = require('./block.service');
  const computedHash = computeBlockHash({
    blockNumber: block.block_number,
    blockVersion: block.block_version,
    createdAt: block.created_at,
    eventCount: block.event_count,
    merkleRoot: block.merkle_root,
    previousBlockHash: block.previous_block_hash,
    hashAlgorithm: block.hash_algorithm,
    pairingRule: block.pairing_rule
  });

  if (typeof block.block_hash !== 'string' || !/^[0-9a-f]{64}$/.test(block.block_hash)) {
    return { valid: false, reason: 'Stored block hash has invalid encoding or length' };
  }
  const computedBytes = Buffer.from(computedHash, 'hex');
  const storedBytes = Buffer.from(block.block_hash, 'hex');
  if (computedBytes.length !== 32 || storedBytes.length !== 32) {
    return { valid: false, reason: 'Block hash has invalid byte length' };
  }
  const match = require('crypto').timingSafeEqual(computedBytes, storedBytes);

  return {
    valid: match,
    reason: match ? 'Block hash valid' : 'Block hash mismatch'
  };
}

/**
 * Generates a proof for an event by reconstructing from block data
 * Useful when you have the block but need to generate a proof
 *
 * @param {string} eventId - Event ID
 * @param {number} blockNumber - Block number
 * @param {Object} privateLedgerDb - Database instance
 * @returns {Object} Proof object or error
 */
function generateProofFromBlock(eventId, blockNumber, privateLedgerDb) {
  const blockEvents = privateLedgerDb.prepare(`
    SELECT event_id, event_hash, leaf_index
    FROM ledger_block_events
    WHERE block_number = ?
    ORDER BY leaf_index
  `).all(blockNumber);

  if (blockEvents.length === 0) {
    throw new Error(`Block ${blockNumber} not found or empty`);
  }

  const eventsForProof = blockEvents.map(e => ({
    eventId: e.event_id,
    eventHash: e.event_hash,
    sequenceNumber: e.leaf_index + 1
  }));

  return generateMerkleProof(eventId, eventsForProof, blockNumber);
}

module.exports = {
  generateMerkleProof,
  verifyMerkleProofAgainstRoot,
  verifyEventInBlock,
  generateProofFromBlock,
  verifyBlockHash
};
