/**
 * Private Block Service for Ledger Prototype
 *
 * Generates and stores private blocks linked by previous-block hashes.
 * Uses a separate SQLite database (private-ledger.sqlite) for ledger data.
 * Never stores raw events or private salts in the ledger.
 */

const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { validateTestMarker, validateIsolatedSqlitePath } = require('./isolatedTestPaths');
const { buildMerkleTree } = require('./merkleTree.service');
const { getEventVerificationData, getAllEvents } = require('./eventRepository');
const { initializeDatabase: initEventDb } = require('./database');

const HASH_ALGORITHM = 'sha256';
const HASH_ENCODING = 'hex';
const BLOCK_VERSION = '1.0.0';
const GENESIS_PREVIOUS_HASH = '0'.repeat(64); // 64-character zero hash for genesis
const PAIRING_RULE = 'duplicate-last-if-odd';

// Database path for private ledger (separate from event database)
const dataDir = path.join(__dirname, '..', '..', 'data');
const defaultPrivateLedgerPath = path.join(dataDir, 'private-ledger.sqlite');
let privateLedgerPath = defaultPrivateLedgerPath;
let isolatedTestRoot = null;

let privateLedgerDb = null;

function configurePrivateLedgerPathForTests(candidatePath, rootPath) {
  if (privateLedgerDb) throw new Error('Cannot change the private ledger path after opening the connection');
  const checked = validateIsolatedSqlitePath(candidatePath, rootPath, 'private-ledger.sqlite', { mustNotExist: true });
  validateTestMarker(rootPath);
  privateLedgerPath = checked.targetPath;
  isolatedTestRoot = checked.rootPath;
  return privateLedgerPath;
}

function assertSafeToReset() {
  if (!isolatedTestRoot || privateLedgerPath === defaultPrivateLedgerPath) {
    throw new Error('Refusing to reset the default private ledger; an isolated test database is required');
  }
  validateTestMarker(isolatedTestRoot);
  validateIsolatedSqlitePath(privateLedgerPath, isolatedTestRoot, 'private-ledger.sqlite');
}

/**
 * Initializes the private ledger database
 * Creates tables for blocks and block-event mappings
 */
function initializePrivateLedger() {
  if (privateLedgerDb) {
    return privateLedgerDb;
  }

  if (privateLedgerPath !== defaultPrivateLedgerPath) assertSafeToReset();
  else if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  privateLedgerDb = new Database(privateLedgerPath);
  privateLedgerDb.pragma('journal_mode = WAL');
  privateLedgerDb.pragma('foreign_keys = ON');

  privateLedgerDb.exec(`
    CREATE TABLE IF NOT EXISTS ledger_blocks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      block_number INTEGER NOT NULL UNIQUE,
      block_version TEXT NOT NULL,
      created_at DATETIME NOT NULL,
      event_count INTEGER NOT NULL,
      merkle_root TEXT NOT NULL,
      previous_block_hash TEXT NOT NULL,
      block_hash TEXT NOT NULL UNIQUE,
      hash_algorithm TEXT NOT NULL,
      pairing_rule TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ledger_block_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      block_number INTEGER NOT NULL,
      event_id TEXT NOT NULL,
      event_hash TEXT NOT NULL,
      leaf_index INTEGER NOT NULL,
      FOREIGN KEY (block_number) REFERENCES ledger_blocks(block_number),
      UNIQUE(block_number, event_id)
    );

    CREATE INDEX IF NOT EXISTS idx_ledger_blocks_number ON ledger_blocks(block_number);
    CREATE INDEX IF NOT EXISTS idx_ledger_block_events_block ON ledger_block_events(block_number);
    CREATE INDEX IF NOT EXISTS idx_ledger_block_events_event ON ledger_block_events(event_id);
  `);

  console.log('✅ Private ledger database initialized at:', privateLedgerPath);
  return privateLedgerDb;
}

/**
 * Gets the private ledger database instance
 * @returns {Database} SQLite database instance
 */
function getPrivateLedgerDb() {
  if (!privateLedgerDb) {
    initializePrivateLedger();
  }
  return privateLedgerDb;
}

// Read-only callers must not trigger SQLite initialization or schema creation.
function getInitializedPrivateLedgerDb() {
  if (!privateLedgerDb) {
    throw new Error('Private ledger database is not already initialized');
  }
  return privateLedgerDb;
}

/**
 * Closes the private ledger database connection
 */
function closePrivateLedger() {
  if (privateLedgerDb) {
    privateLedgerDb.close();
    privateLedgerDb = null;
    console.log('🔒 Private ledger database connection closed');
  }
}

/**
 * Computes a canonical block hash from block header fields
 * Uses deterministic JSON serialization of the header
 *
 * @param {Object} header - Block header object
 * @returns {string} 64-character hex block hash
 */
function computeBlockHash(header) {
  const requiredFields = [
    'blockNumber', 'blockVersion', 'createdAt', 'eventCount',
    'merkleRoot', 'previousBlockHash', 'hashAlgorithm', 'pairingRule'
  ];

  for (const field of requiredFields) {
    if (!(field in header)) {
      throw new Error(`Missing required block header field: ${field}`);
    }
  }

  // Create canonical header with deterministic property ordering
  const canonicalHeader = {
    blockNumber: header.blockNumber,
    blockVersion: header.blockVersion,
    createdAt: header.createdAt,
    eventCount: header.eventCount,
    merkleRoot: header.merkleRoot,
    previousBlockHash: header.previousBlockHash,
    hashAlgorithm: header.hashAlgorithm,
    pairingRule: header.pairingRule
  };

  const canonicalString = JSON.stringify(canonicalHeader);

  const hash = crypto.createHash(HASH_ALGORITHM);
  hash.update(canonicalString);
  return hash.digest(HASH_ENCODING);
}

/**
 * Builds blocks from simulated events
 * Creates at least two linked blocks: Block 1 (EVT-SIM-001, EVT-SIM-002), Block 2 (EVT-SIM-003)
 * Idempotent: safe to rerun without duplicating existing blocks
 *
 * @param {Object} options - Options for block building
 * @param {number} options.batchSize - Number of events per block (default: 2)
 * @returns {Array<Object>} Array of created blocks
 */
function buildBlocks(options = {}) {
  const batchSize = options.batchSize || 2;

  // Initialize databases
  initEventDb();
  const ledgerDb = initializePrivateLedger();

  // Get all simulated events from Task 1 database
  const events = getAllEvents();
  if (events.length === 0) {
    throw new Error('No events found in event database. Run seedEvents.js first.');
  }

  // Get verification data (includes event hashes) for all events
  const eventsWithHashes = events.map(event => {
    const verificationData = getEventVerificationData(event.eventId);
    if (!verificationData) {
      throw new Error(`Verification data not found for ${event.eventId}`);
    }
    return {
      eventId: event.eventId,
      eventHash: verificationData.hash,
      sequenceNumber: event.sequenceNumber
    };
  });

  // Sort by sequenceNumber, then eventId
  eventsWithHashes.sort((a, b) => {
    if (a.sequenceNumber !== b.sequenceNumber) {
      return a.sequenceNumber - b.sequenceNumber;
    }
    return a.eventId.localeCompare(b.eventId);
  });

  // Check existing blocks to avoid duplication
  const existingBlocks = ledgerDb.prepare('SELECT block_number FROM ledger_blocks ORDER BY block_number').all();
  const existingBlockNumbers = new Set(existingBlocks.map(b => b.block_number));

  // Determine the last existing block number and its hash for chaining
  let lastExistingBlockNumber = 0;
  let previousBlockHash = GENESIS_PREVIOUS_HASH;

  if (existingBlockNumbers.size > 0) {
    lastExistingBlockNumber = Math.max(...existingBlockNumbers);
    const lastBlock = ledgerDb.prepare(`
      SELECT block_hash FROM ledger_blocks WHERE block_number = ?
    `).get(lastExistingBlockNumber);
    if (lastBlock) {
      previousBlockHash = lastBlock.block_hash;
    }
  }

  const createdBlocks = [];

  // Process events in batches
  // Block number = batch index + 1 (1-based)
  for (let i = 0; i < eventsWithHashes.length; i += batchSize) {
    const batch = eventsWithHashes.slice(i, i + batchSize);
    const batchIndex = i / batchSize; // 0-based batch index
    const blockNumber = batchIndex + 1; // 1-based block number

    // Skip if block already exists (idempotent)
    if (existingBlockNumbers.has(blockNumber)) {
      console.log(`⏭️  Block ${blockNumber} already exists, skipping`);
      // Update previousBlockHash to this block's hash for next iteration
      const existingBlock = ledgerDb.prepare('SELECT block_hash FROM ledger_blocks WHERE block_number = ?').get(blockNumber);
      if (existingBlock) {
        previousBlockHash = existingBlock.block_hash;
      }
      continue;
    }

    // Build Merkle tree for this batch
    const merkleTree = buildMerkleTree(batch);

    // Create block header
    const createdAt = new Date().toISOString();
    const header = {
      blockNumber,
      blockVersion: BLOCK_VERSION,
      createdAt,
      eventCount: batch.length,
      merkleRoot: merkleTree.merkleRoot,
      previousBlockHash,
      hashAlgorithm: 'SHA-256',
      pairingRule: PAIRING_RULE
    };

    // Compute block hash
    const blockHash = computeBlockHash(header);

    // Insert block using transaction
    const insertBlock = ledgerDb.prepare(`
      INSERT INTO ledger_blocks (block_number, block_version, created_at, event_count,
                                 merkle_root, previous_block_hash, block_hash, hash_algorithm, pairing_rule)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertBlockEvent = ledgerDb.prepare(`
      INSERT INTO ledger_block_events (block_number, event_id, event_hash, leaf_index)
      VALUES (?, ?, ?, ?)
    `);

    const transaction = ledgerDb.transaction(() => {
      insertBlock.run(
        header.blockNumber,
        header.blockVersion,
        header.createdAt,
        header.eventCount,
        header.merkleRoot,
        header.previousBlockHash,
        blockHash,
        header.hashAlgorithm,
        header.pairingRule
      );

      // Insert event memberships
      for (let j = 0; j < batch.length; j++) {
        const event = batch[j];
        const leafIndex = merkleTree.leaves.findIndex(l => l.eventId === event.eventId);
        insertBlockEvent.run(blockNumber, event.eventId, event.eventHash, leafIndex);
      }
    });

    try {
      transaction();
      createdBlocks.push({
        blockNumber,
        blockVersion: header.blockVersion,
        createdAt: header.createdAt,
        eventCount: header.eventCount,
        merkleRoot: header.merkleRoot,
        previousBlockHash: header.previousBlockHash,
        blockHash,
        hashAlgorithm: header.hashAlgorithm,
        pairingRule: header.pairingRule,
        events: batch.map(e => e.eventId)
      });

      console.log(`✅ Block ${blockNumber} created with ${batch.length} event(s) | Root: ${merkleTree.merkleRoot.substring(0, 16)}... | Hash: ${blockHash.substring(0, 16)}...`);

      // Update for next block
      previousBlockHash = blockHash;
    } catch (error) {
      console.error(`❌ Failed to create block ${blockNumber}:`, error.message);
      throw error;
    }
  }

  if (createdBlocks.length === 0) {
    console.log('ℹ️  No new blocks created (all blocks already exist)');
  }

  return createdBlocks;
}

/**
 * Appends one already-stored event as a new block without rebuilding or
 * renumbering existing blocks. The immediate transaction serializes competing
 * writers across SQLite connections; a previously committed matching event is
 * returned as an idempotent success.
 */
function appendEventToLedger(eventId) {
  const verificationData = getEventVerificationData(eventId);
  if (!verificationData) throw new Error(`Event ${eventId} is not present in the event repository`);

  const ledgerDb = getPrivateLedgerDb();
  const append = ledgerDb.transaction(() => {
    const memberships = ledgerDb.prepare(
      `SELECT block_number, event_hash, leaf_index
       FROM ledger_block_events WHERE event_id = ? ORDER BY block_number`
    ).all(eventId);

    if (memberships.length > 1) {
      throw new Error(`Event ${eventId} already has multiple ledger memberships`);
    }
    if (memberships.length === 1) {
      const membership = memberships[0];
      if (membership.event_hash !== verificationData.hash) {
        throw new Error(`Stored ledger membership does not match event ${eventId}`);
      }
      const block = ledgerDb.prepare(
        'SELECT block_hash FROM ledger_blocks WHERE block_number = ?'
      ).get(membership.block_number);
      if (!block || !verifyBlockHash(membership.block_number).valid) {
        throw new Error(`Existing ledger block for event ${eventId} is invalid`);
      }
      return { created: false, blockNumber: membership.block_number, blockHash: block.block_hash };
    }

    const lastBlock = ledgerDb.prepare(
      'SELECT block_number, block_hash FROM ledger_blocks ORDER BY block_number DESC LIMIT 1'
    ).get();
    if (lastBlock) {
      const chainCheck = verifyBlockChain();
      if (!chainCheck.valid) throw new Error('Cannot append to an invalid ledger block chain');
    }

    const event = JSON.parse(verificationData.canonicalEvent);
    const merkleTree = buildMerkleTree([{
      eventId,
      eventHash: verificationData.hash,
      sequenceNumber: event.sequenceNumber
    }]);
    const header = {
      blockNumber: (lastBlock?.block_number || 0) + 1,
      blockVersion: BLOCK_VERSION,
      createdAt: new Date().toISOString(),
      eventCount: 1,
      merkleRoot: merkleTree.merkleRoot,
      previousBlockHash: lastBlock?.block_hash || GENESIS_PREVIOUS_HASH,
      hashAlgorithm: 'SHA-256',
      pairingRule: PAIRING_RULE
    };
    const blockHash = computeBlockHash(header);

    ledgerDb.prepare(`
      INSERT INTO ledger_blocks (block_number, block_version, created_at, event_count,
                                 merkle_root, previous_block_hash, block_hash, hash_algorithm, pairing_rule)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      header.blockNumber,
      header.blockVersion,
      header.createdAt,
      header.eventCount,
      header.merkleRoot,
      header.previousBlockHash,
      blockHash,
      header.hashAlgorithm,
      header.pairingRule
    );
    ledgerDb.prepare(`
      INSERT INTO ledger_block_events (block_number, event_id, event_hash, leaf_index)
      VALUES (?, ?, ?, ?)
    `).run(header.blockNumber, eventId, verificationData.hash, 0);

    return { created: true, blockNumber: header.blockNumber, blockHash };
  });

  return append.immediate();
}

/**
 * Gets a block by number
 * @param {number} blockNumber - Block number
 * @returns {Object|null} Block object or null
 */
function getBlock(blockNumber) {
  const ledgerDb = getPrivateLedgerDb();
  return ledgerDb.prepare(`
    SELECT * FROM ledger_blocks WHERE block_number = ?
  `).get(blockNumber);
}

/**
 * Gets all blocks in order
 * @returns {Array<Object>} Array of blocks
 */
function getAllBlocks() {
  const ledgerDb = getPrivateLedgerDb();
  return ledgerDb.prepare(`
    SELECT * FROM ledger_blocks ORDER BY block_number
  `).all();
}

/**
 * Gets events for a specific block
 * @param {number} blockNumber - Block number
 * @returns {Array<Object>} Array of block events
 */
function getBlockEvents(blockNumber) {
  const ledgerDb = getPrivateLedgerDb();
  return ledgerDb.prepare(`
    SELECT * FROM ledger_block_events WHERE block_number = ? ORDER BY leaf_index
  `).all(blockNumber);
}

/**
 * Verifies the integrity of the entire block chain
 * @returns {Object} Verification results
 */
function verifyBlockChain() {
  const ledgerDb = getPrivateLedgerDb();
  const blocks = getAllBlocks();

  if (blocks.length === 0) {
    return {
      valid: false,
      reason: 'No blocks in chain',
      blocks: [],
      overall: 'FAIL'
    };
  }

  const results = [];
  let allValid = true;

  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];
    const blockResult = {
      blockNumber: block.block_number,
      checks: {}
    };

    // Check 1: Block numbers are sequential
    const expectedNumber = i + 1;
    blockResult.checks.sequential = block.block_number === expectedNumber;
    if (!blockResult.checks.sequential) {
      allValid = false;
    }

    // Check 2: Genesis previous-block hash is correct
    if (i === 0) {
      blockResult.checks.genesisPreviousHash = block.previous_block_hash === GENESIS_PREVIOUS_HASH;
      if (!blockResult.checks.genesisPreviousHash) {
        allValid = false;
      }
    } else {
      // Check 3: Subsequent blocks reference actual previous block hash
      const prevBlock = blocks[i - 1];
      blockResult.checks.previousHashLink = block.previous_block_hash === prevBlock.block_hash;
      if (!blockResult.checks.previousHashLink) {
        allValid = false;
      }
    }

    // Check 4: Block hash can be reproduced from header
    const header = {
      blockNumber: block.block_number,
      blockVersion: block.block_version,
      createdAt: block.created_at,
      eventCount: block.event_count,
      merkleRoot: block.merkle_root,
      previousBlockHash: block.previous_block_hash,
      hashAlgorithm: block.hash_algorithm,
      pairingRule: block.pairing_rule
    };

    const computedHash = computeBlockHash(header);
    blockResult.checks.blockHashReproducible = computedHash === block.block_hash;
    if (!blockResult.checks.blockHashReproducible) {
      allValid = false;
    }
    blockResult.computedHash = computedHash;
    blockResult.storedHash = block.block_hash;

    // Check 5: Block's Merkle root matches its event memberships
    const blockEvents = getBlockEvents(block.block_number);
    if (blockEvents.length > 0) {
      const eventsForMerkle = blockEvents.map(e => ({
        eventId: e.event_id,
        eventHash: e.event_hash,
        sequenceNumber: e.leaf_index + 1
      }));

      try {
        const merkleTree = buildMerkleTree(eventsForMerkle);
        blockResult.checks.merkleRootMatches = merkleTree.merkleRoot === block.merkle_root;
        blockResult.computedMerkleRoot = merkleTree.merkleRoot;
        blockResult.storedMerkleRoot = block.merkle_root;
        if (!blockResult.checks.merkleRootMatches) {
          allValid = false;
        }
      } catch (error) {
        blockResult.checks.merkleRootMatches = false;
        blockResult.merkleError = error.message;
        allValid = false;
      }
    } else {
      blockResult.checks.merkleRootMatches = false;
      blockResult.merkleError = 'No events in block';
      allValid = false;
    }

    blockResult.valid = Object.values(blockResult.checks).every(v => v === true);
    results.push(blockResult);
  }

  return {
    valid: allValid,
    blocks: results,
    overall: allValid ? 'PASS' : 'FAIL',
    totalBlocks: blocks.length
  };
}

/**
 * Verifies a specific block's hash
 * @param {number} blockNumber - Block number
 * @returns {Object} Verification result
 */
function verifyBlockHash(blockNumber) {
  const ledgerDb = getPrivateLedgerDb();
  const block = ledgerDb.prepare(`
    SELECT * FROM ledger_blocks WHERE block_number = ?
  `).get(blockNumber);

  if (!block) {
    return { valid: false, reason: 'Block not found' };
  }

  const header = {
    blockNumber: block.block_number,
    blockVersion: block.block_version,
    createdAt: block.created_at,
    eventCount: block.event_count,
    merkleRoot: block.merkle_root,
    previousBlockHash: block.previous_block_hash,
    hashAlgorithm: block.hash_algorithm,
    pairingRule: block.pairing_rule
  };

  let computedHash;
  let match = false;
  try {
    computedHash = computeBlockHash(header);
    if (typeof block.block_hash === 'string' && /^[0-9a-f]{64}$/.test(block.block_hash)) {
      const computedBytes = Buffer.from(computedHash, HASH_ENCODING);
      const storedBytes = Buffer.from(block.block_hash, HASH_ENCODING);
      if (computedBytes.length === 32 && storedBytes.length === 32) {
        match = crypto.timingSafeEqual(computedBytes, storedBytes);
      }
    }
  } catch (error) {
    return { valid: false, reason: 'Block hash or header is malformed' };
  }

  return {
    valid: match,
    reason: match ? 'Block hash valid' : 'Block hash mismatch or malformed encoding',
    ...(computedHash ? { computedHash } : {})
  };
}

/**
 * Clears all blocks (for testing)
 * Deletes block_events first to avoid foreign key constraint violations
 * @returns {number} Number of deleted blocks
 */
function clearAllBlocks() {
  assertSafeToReset();
  const ledgerDb = getPrivateLedgerDb();
  ledgerDb.prepare('DELETE FROM ledger_block_events').run();
  const result = ledgerDb.prepare('DELETE FROM ledger_blocks').run();
  return result.changes;
}

module.exports = {
  initializePrivateLedger,
  getPrivateLedgerDb,
  getInitializedPrivateLedgerDb,
  closePrivateLedger,
  computeBlockHash,
  buildBlocks,
  appendEventToLedger,
  getBlock,
  getAllBlocks,
  getBlockEvents,
  verifyBlockChain,
  verifyBlockHash,
  clearAllBlocks,
  configurePrivateLedgerPathForTests,
  assertSafeToResetDatabase: assertSafeToReset,
  get privateLedgerPath() { return privateLedgerPath; },
  getPrivateLedgerPath: () => privateLedgerPath,
  GENESIS_PREVIOUS_HASH,
  BLOCK_VERSION,
  PAIRING_RULE
};
