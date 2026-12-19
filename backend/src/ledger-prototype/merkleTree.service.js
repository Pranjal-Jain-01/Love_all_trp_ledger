/**
 * Merkle Tree Service for Ledger Prototype
 *
 * Builds Merkle trees from salted event hashes using domain-separated SHA-256.
 *
 * Domain Separation:
 * - Leaf hash: SHA256(0x00 || EventHashBytes)
 * - Parent hash: SHA256(0x01 || LeftHashBytes || RightHashBytes)
 *
 * Pairing Rule:
 * 1. Combine hashes from left to right
 * 2. Pair consecutive hashes
 * 3. If odd number of hashes, duplicate the final hash to form a pair
 * 4. Continue until one hash remains (Merkle root)
 * 5. Deterministic ordering by sequenceNumber, then eventId as tie-breaker
 */

const crypto = require('crypto');

const HASH_ALGORITHM = 'sha256';
const HASH_ENCODING = 'hex';
const HASH_BYTE_LENGTH = 32; // SHA-256 produces 32 bytes
const LEAF_PREFIX = Buffer.from([0x00]);
const PARENT_PREFIX = Buffer.from([0x01]);

/**
 * Validates that a string is a valid 64-character hex SHA-256 hash
 * @param {string} hash - Hash string to validate
 * @throws {Error} If hash is invalid
 */
function validateHash(hash) {
  if (typeof hash !== 'string' || hash.length !== 64 || !/^[0-9a-f]{64}$/.test(hash)) {
    throw new Error('Invalid hash format: must be 64-character hex string');
  }
}

/**
 * Converts hex hash string to Buffer
 * @param {string} hash - 64-character hex string
 * @returns {Buffer} 32-byte buffer
 */
function hashToBytes(hash) {
  validateHash(hash);
  return Buffer.from(hash, HASH_ENCODING);
}

/**
 * Computes a leaf hash from an event hash
 * LeafHash = SHA256(0x00 || EventHashBytes)
 *
 * @param {string} eventHash - 64-character hex event hash
 * @returns {string} 64-character hex leaf hash
 */
function computeLeafHash(eventHash) {
  const eventHashBytes = hashToBytes(eventHash);
  const prefixed = Buffer.concat([LEAF_PREFIX, eventHashBytes]);

  const hash = crypto.createHash(HASH_ALGORITHM);
  hash.update(prefixed);
  return hash.digest(HASH_ENCODING);
}

/**
 * Computes a parent hash from two child hashes
 * ParentHash = SHA256(0x01 || LeftHashBytes || RightHashBytes)
 *
 * @param {string} leftHash - 64-character hex left child hash
 * @param {string} rightHash - 64-character hex right child hash
 * @returns {string} 64-character hex parent hash
 */
function computeParentHash(leftHash, rightHash) {
  const leftBytes = hashToBytes(leftHash);
  const rightBytes = hashToBytes(rightHash);
  const prefixed = Buffer.concat([PARENT_PREFIX, leftBytes, rightBytes]);

  const hash = crypto.createHash(HASH_ALGORITHM);
  hash.update(prefixed);
  return hash.digest(HASH_ENCODING);
}

/**
 * Builds a Merkle tree from an array of event hashes
 * Returns all tree levels for proof generation
 *
 * @param {Array<Object>} events - Array of { eventId, eventHash, sequenceNumber }
 * @returns {Object} Merkle tree with root, levels, leaves, and metadata
 */
function buildMerkleTree(events) {
  if (!events || events.length === 0) {
    throw new Error('Cannot build Merkle tree from empty event list');
  }

  // Validate all event hashes
  for (const event of events) {
    validateHash(event.eventHash);
    if (!event.eventId || !event.sequenceNumber) {
      throw new Error('Each event must have eventId, eventHash, and sequenceNumber');
    }
  }

  // Sort by sequenceNumber, then eventId as deterministic tie-breaker
  const sortedEvents = [...events].sort((a, b) => {
    if (a.sequenceNumber !== b.sequenceNumber) {
      return a.sequenceNumber - b.sequenceNumber;
    }
    return a.eventId.localeCompare(b.eventId);
  });

  // Build leaf hashes from event hashes
  const leaves = sortedEvents.map(event => ({
    eventId: event.eventId,
    eventHash: event.eventHash,
    leafHash: computeLeafHash(event.eventHash),
    sequenceNumber: event.sequenceNumber
  }));

  // Build tree levels
  const levels = [];
  let currentLevel = leaves.map(l => l.leafHash);
  levels.push([...currentLevel]); // Level 0: leaf hashes

  while (currentLevel.length > 1) {
    const nextLevel = [];

    for (let i = 0; i < currentLevel.length; i += 2) {
      const left = currentLevel[i];
      // Odd-leaf duplication rule: if no right sibling, duplicate left
      const right = (i + 1 < currentLevel.length) ? currentLevel[i + 1] : left;
      const parent = computeParentHash(left, right);
      nextLevel.push(parent);
    }

    levels.push([...nextLevel]);
    currentLevel = nextLevel;
  }

  const merkleRoot = currentLevel[0];

  return {
    merkleRoot,
    leafCount: leaves.length,
    leaves, // Ordered leaves with metadata
    levels, // All levels from leaves to root
    pairingRule: 'duplicate-last-if-odd',
    hashAlgorithm: 'SHA-256',
    domainSeparation: {
      leaf: '0x00',
      parent: '0x01'
    }
  };
}

/**
 * Gets the sibling hashes and their positions for a given leaf index
 * Used for Merkle proof generation
 *
 * @param {Object} merkleTree - Result from buildMerkleTree
 * @param {number} leafIndex - Index of the leaf (0-based)
 * @returns {Array<Object>} Array of { hash, position: 'LEFT' | 'RIGHT' }
 */
function getProofSiblings(merkleTree, leafIndex) {
  if (leafIndex < 0 || leafIndex >= merkleTree.leafCount) {
    throw new Error(`Invalid leaf index: ${leafIndex}. Valid range: 0-${merkleTree.leafCount - 1}`);
  }

  const siblings = [];
  let currentIndex = leafIndex;

  // Iterate through each level (except root level)
  for (let level = 0; level < merkleTree.levels.length - 1; level++) {
    const levelHashes = merkleTree.levels[level];
    const isRight = currentIndex % 2 === 1;
    const siblingIndex = isRight ? currentIndex - 1 : currentIndex + 1;

    // Handle odd-leaf duplication: if sibling doesn't exist, use current (duplicated)
    const siblingHash = (siblingIndex < levelHashes.length)
      ? levelHashes[siblingIndex]
      : levelHashes[currentIndex];

    siblings.push({
      hash: siblingHash,
      position: isRight ? 'LEFT' : 'RIGHT'
    });

    // Move up to parent index
    currentIndex = Math.floor(currentIndex / 2);
  }

  return siblings;
}

/**
 * Verifies a Merkle proof against a known root
 *
 * @param {Object} proof - Proof object with leafHash, siblings, merkleRoot
 * @returns {Object} Verification result { valid: boolean, reason?: string }
 */
function verifyMerkleProof(proof) {
  // Validate proof structure
  if (!proof || typeof proof !== 'object') {
    return { valid: false, reason: 'Invalid proof: not an object' };
  }

  if (!proof.leafHash || typeof proof.leafHash !== 'string') {
    return { valid: false, reason: 'Invalid proof: missing leafHash' };
  }

  if (!proof.siblings || !Array.isArray(proof.siblings)) {
    return { valid: false, reason: 'Invalid proof: missing siblings array' };
  }

  if (!proof.merkleRoot || typeof proof.merkleRoot !== 'string') {
    return { valid: false, reason: 'Invalid proof: missing merkleRoot' };
  }

  // Validate hash formats
  try {
    validateHash(proof.leafHash);
    validateHash(proof.merkleRoot);
    for (const sibling of proof.siblings) {
      validateHash(sibling.hash);
      if (sibling.position !== 'LEFT' && sibling.position !== 'RIGHT') {
        return { valid: false, reason: `Invalid sibling position: ${sibling.position}` };
      }
    }
  } catch (error) {
    return { valid: false, reason: error.message };
  }

  // Recompute root from proof
  let currentHash = proof.leafHash;

  for (const sibling of proof.siblings) {
    if (sibling.position === 'LEFT') {
      // Sibling is on the left, current is on the right
      currentHash = computeParentHash(sibling.hash, currentHash);
    } else {
      // Sibling is on the right, current is on the left
      currentHash = computeParentHash(currentHash, sibling.hash);
    }
  }

  // Compare with expected root (timing-safe)
  const match = crypto.timingSafeEqual(
    Buffer.from(currentHash, HASH_ENCODING),
    Buffer.from(proof.merkleRoot, HASH_ENCODING)
  );

  return {
    valid: match,
    reason: match ? 'VALID: Proof matches Merkle root' : 'INVALID: Proof does not match Merkle root'
  };
}

module.exports = {
  buildMerkleTree,
  computeLeafHash,
  computeParentHash,
  getProofSiblings,
  verifyMerkleProof,
  validateHash,
  LEAF_PREFIX,
  PARENT_PREFIX,
  HASH_ALGORITHM,
  HASH_ENCODING
};