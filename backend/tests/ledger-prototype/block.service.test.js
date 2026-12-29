/**
 * Jest Tests for Block Service
 *
 * Tests cover:
 * 1. At least two blocks are generated
 * 2. Every block contains a Merkle root
 * 3. Genesis previous-block hash is correct
 * 4. Second block links to the first block's hash
 * 5. Block hashes can be reproduced
 * 6. Incorrect previous-block hashes are detected
 * 7. Modified block headers are detected
 * 8. Duplicate event membership is prevented
 * 9. Re-running block generation does not duplicate existing blocks
 * 10. Event records and private salts are not copied into the ledger database
 */

const { initializeDatabase, closeDatabase } = require('../../src/ledger-prototype/database');
const { insertEvent, getEventVerificationData, clearAllEvents } = require('../../src/ledger-prototype/eventRepository');
const { initializePrivateLedger, buildBlocks, appendEventToLedger, getBlock, getAllBlocks, getBlockEvents, verifyBlockChain, verifyBlockHash, clearAllBlocks, closePrivateLedger, computeBlockHash, GENESIS_PREVIOUS_HASH, getPrivateLedgerPath } = require('../../src/ledger-prototype/block.service');
const { createIsolatedDatabases } = require('./isolatedDatabases');
let isolatedDatabases;
const { SIMULATED_EVENTS } = require('../../src/ledger-prototype/seedEvents');

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

describe('Block Service', () => {

  beforeAll(() => {
    isolatedDatabases = createIsolatedDatabases();
    initializeDatabase();
    initializePrivateLedger();
  });

  afterAll(() => {
  if (isolatedDatabases) isolatedDatabases.closeAndRemove();
  });

  beforeEach(() => {
    clearAllEvents();
    clearAllBlocks();
  });

  describe('Block Generation', () => {
    test('generates at least two blocks with batch size 2', () => {
      for (const event of SIMULATED_EVENTS) {
        insertEvent(event);
      }

      const blocks = buildBlocks({ batchSize: 2 });

      expect(blocks.length).toBeGreaterThanOrEqual(2);
    });

    test('every block contains a Merkle root', () => {
      for (const event of SIMULATED_EVENTS) {
        insertEvent(event);
      }

      const blocks = buildBlocks({ batchSize: 2 });

      for (const block of blocks) {
        expect(block.merkleRoot).toBeDefined();
        expect(block.merkleRoot.length).toBe(64);
        expect(block.merkleRoot).toMatch(/^[0-9a-f]{64}$/);
      }
    });

    test('genesis block has correct previous-block hash (64 zeros)', () => {
      for (const event of SIMULATED_EVENTS) {
        insertEvent(event);
      }

      const blocks = buildBlocks({ batchSize: 2 });
      const genesisBlock = blocks[0];

      expect(genesisBlock.blockNumber).toBe(1);
      expect(genesisBlock.previousBlockHash).toBe(GENESIS_PREVIOUS_HASH);
      expect(genesisBlock.previousBlockHash).toBe('0'.repeat(64));
    });

    test('second block links to first block hash', () => {
      for (const event of SIMULATED_EVENTS) {
        insertEvent(event);
      }

      const blocks = buildBlocks({ batchSize: 2 });

      expect(blocks.length).toBeGreaterThanOrEqual(2);
      expect(blocks[1].previousBlockHash).toBe(blocks[0].blockHash);
      expect(blocks[1].blockNumber).toBe(2);
    });

    test('block hashes can be reproduced from header', () => {
      for (const event of SIMULATED_EVENTS) {
        insertEvent(event);
      }

      const blocks = buildBlocks({ batchSize: 2 });

      for (const block of blocks) {
        const computedHash = computeBlockHash({
          blockNumber: block.blockNumber,
          blockVersion: block.blockVersion,
          createdAt: block.createdAt,
          eventCount: block.eventCount,
          merkleRoot: block.merkleRoot,
          previousBlockHash: block.previousBlockHash,
          hashAlgorithm: block.hashAlgorithm,
          pairingRule: block.pairingRule
        });

        expect(computedHash).toBe(block.blockHash);
      }
    });

    test('block contains correct event count and event references', () => {
      for (const event of SIMULATED_EVENTS) {
        insertEvent(event);
      }

      const blocks = buildBlocks({ batchSize: 2 });

      // Block 1 should have 2 events
      expect(blocks[0].eventCount).toBe(2);
      expect(blocks[0].events).toContain('EVT-SIM-001');
      expect(blocks[0].events).toContain('EVT-SIM-002');
      expect(blocks[0].events).not.toContain('EVT-SIM-003');

      // Block 2 should have 1 event
      expect(blocks[1].eventCount).toBe(1);
      expect(blocks[1].events).toContain('EVT-SIM-003');
    });

    test('block has correct version and metadata', () => {
      for (const event of SIMULATED_EVENTS) {
        insertEvent(event);
      }

      const blocks = buildBlocks({ batchSize: 2 });

      for (const block of blocks) {
        expect(block.blockVersion).toBe('1.0.0');
        expect(block.hashAlgorithm).toBe('SHA-256');
        expect(block.pairingRule).toBe('duplicate-last-if-odd');
        expect(block.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
      }
    });
  });

  describe('Idempotency and Duplication Prevention', () => {
    test('re-running block generation does not duplicate existing blocks', () => {
      for (const event of SIMULATED_EVENTS) {
        insertEvent(event);
      }

      const blocks1 = buildBlocks({ batchSize: 2 });
      const blocks2 = buildBlocks({ batchSize: 2 });

      expect(blocks2.length).toBe(0); // No new blocks created
      const allBlocks = getAllBlocks();
      expect(allBlocks.length).toBe(blocks1.length);
    });

    test('duplicate event membership is prevented by unique constraint', () => {
      for (const event of SIMULATED_EVENTS) {
        insertEvent(event);
      }

      buildBlocks({ batchSize: 2 });

      // Try to insert duplicate event into block manually - should fail
      const ledgerDb = require('../../src/ledger-prototype/block.service').getPrivateLedgerDb();
      const insertBlockEventStmt = ledgerDb.prepare(`
        INSERT INTO ledger_block_events (block_number, event_id, event_hash, leaf_index)
        VALUES (?, ?, ?, ?)
      `);

      expect(() => insertBlockEventStmt.run(1, 'EVT-SIM-001', 'fakehash', 0))
        .toThrow(); // UNIQUE constraint violation
    });

    test('events are not duplicated across blocks', () => {
      for (const event of SIMULATED_EVENTS) {
        insertEvent(event);
      }

      const blocks = buildBlocks({ batchSize: 2 });

      // Verify each event appears in exactly one block
      const allBlockEvents = getAllBlocks().flatMap(b => getBlockEvents(b.block_number).map(e => e.event_id));
      const uniqueEvents = new Set(allBlockEvents);
      expect(uniqueEvents.size).toBe(allBlockEvents.length);
      expect(allBlockEvents.length).toBe(3);
    });
  });

  describe('Block Chain Verification', () => {
    test('valid chain passes verification', () => {
      for (const event of SIMULATED_EVENTS) {
        insertEvent(event);
      }

      buildBlocks({ batchSize: 2 });

      const result = verifyBlockChain();

      expect(result.valid).toBe(true);
      expect(result.overall).toBe('PASS');
      expect(result.totalBlocks).toBeGreaterThanOrEqual(2);
    });

    test('block numbers are sequential', () => {
      for (const event of SIMULATED_EVENTS) {
        insertEvent(event);
      }

      buildBlocks({ batchSize: 2 });
      const result = verifyBlockChain();

      for (const block of result.blocks) {
        expect(block.checks.sequential).toBe(true);
      }
    });

    test('genesis previous-block hash check passes', () => {
      for (const event of SIMULATED_EVENTS) {
        insertEvent(event);
      }

      buildBlocks({ batchSize: 2 });
      const result = verifyBlockChain();

      expect(result.blocks[0].checks.genesisPreviousHash).toBe(true);
    });

    test('subsequent blocks link to previous block hash', () => {
      for (const event of SIMULATED_EVENTS) {
        insertEvent(event);
      }

      buildBlocks({ batchSize: 2 });
      const result = verifyBlockChain();

      expect(result.blocks[1].checks.previousHashLink).toBe(true);
    });

    test('block hash reproducibility check passes', () => {
      for (const event of SIMULATED_EVENTS) {
        insertEvent(event);
      }

      buildBlocks({ batchSize: 2 });
      const result = verifyBlockChain();

      for (const block of result.blocks) {
        expect(block.checks.blockHashReproducible).toBe(true);
        expect(block.computedHash).toBe(block.storedHash);
      }
    });

    test('Merkle root matches event memberships', () => {
      for (const event of SIMULATED_EVENTS) {
        insertEvent(event);
      }

      buildBlocks({ batchSize: 2 });
      const result = verifyBlockChain();

      for (const block of result.blocks) {
        expect(block.checks.merkleRootMatches).toBe(true);
        expect(block.computedMerkleRoot).toBe(block.storedMerkleRoot);
      }
    });
  });

  describe('Tampering Detection', () => {
    test('detects modified block header (changed merkle root)', () => {
      for (const event of SIMULATED_EVENTS) {
        insertEvent(event);
      }

      buildBlocks({ batchSize: 2 });

      const ledgerDb = require('../../src/ledger-prototype/block.service').getPrivateLedgerDb();
      // Tamper with block 1's merkle root
      ledgerDb.prepare('UPDATE ledger_blocks SET merkle_root = ? WHERE block_number = 1')
        .run('0'.repeat(64));

      const result = verifyBlockChain();
      expect(result.valid).toBe(false);
      expect(result.blocks[0].checks.blockHashReproducible).toBe(false);
      expect(result.blocks[0].checks.merkleRootMatches).toBe(false);
    });

    test('detects modified previous-block hash reference', () => {
      for (const event of SIMULATED_EVENTS) {
        insertEvent(event);
      }

      buildBlocks({ batchSize: 2 });

      const ledgerDb = require('../../src/ledger-prototype/block.service').getPrivateLedgerDb();
      // Tamper with block 2's previous_block_hash
      ledgerDb.prepare('UPDATE ledger_blocks SET previous_block_hash = ? WHERE block_number = 2')
        .run('0'.repeat(64));

      const result = verifyBlockChain();
      expect(result.valid).toBe(false);
      expect(result.blocks[1].checks.previousHashLink).toBe(false);
    });

    test('detects modified block hash', () => {
      for (const event of SIMULATED_EVENTS) {
        insertEvent(event);
      }

      buildBlocks({ batchSize: 2 });

      const ledgerDb = require('../../src/ledger-prototype/block.service').getPrivateLedgerDb();
      // Tamper with block 1's block_hash
      ledgerDb.prepare('UPDATE ledger_blocks SET block_hash = ? WHERE block_number = 1')
        .run('0'.repeat(64));

      const result = verifyBlockChain();
      expect(result.valid).toBe(false);
      expect(result.blocks[0].checks.blockHashReproducible).toBe(false);
    });

    test('detects incorrect genesis previous hash', () => {
      for (const event of SIMULATED_EVENTS) {
        insertEvent(event);
      }

      buildBlocks({ batchSize: 2 });

      const ledgerDb = require('../../src/ledger-prototype/block.service').getPrivateLedgerDb();
      // Tamper with genesis previous hash
      ledgerDb.prepare('UPDATE ledger_blocks SET previous_block_hash = ? WHERE block_number = 1')
        .run('1'.repeat(64));

      const result = verifyBlockChain();
      expect(result.valid).toBe(false);
      expect(result.blocks[0].checks.genesisPreviousHash).toBe(false);
    });
  });

  describe('Private Ledger Database Isolation', () => {
    test('private ledger database file is created separately', () => {
      for (const event of SIMULATED_EVENTS) {
        insertEvent(event);
      }

      buildBlocks({ batchSize: 2 });

      expect(fs.existsSync(getPrivateLedgerPath())).toBe(true);
    });

    test('event records and private salts are not copied into ledger database', () => {
      for (const event of SIMULATED_EVENTS) {
        insertEvent(event);
      }

      buildBlocks({ batchSize: 2 });

      const ledgerDb = require('../../src/ledger-prototype/block.service').getPrivateLedgerDb();

      // Check ledger_blocks table - no event data
      const blocks = ledgerDb.prepare('SELECT * FROM ledger_blocks').all();
      for (const block of blocks) {
        // Should not contain any event data
        expect(block.canonical_event).toBeUndefined();
        expect(block.salt).toBeUndefined();
        expect(block.event_json).toBeUndefined();
      }

      // Check ledger_block_events table - only hashes and references
      const blockEvents = ledgerDb.prepare('SELECT * FROM ledger_block_events').all();
      for (const be of blockEvents) {
        expect(be.event_id).toBeDefined();
        expect(be.event_hash).toBeDefined();
        expect(be.leaf_index).toBeDefined();
        // Should NOT have canonical event, salt, amount, etc.
        expect(be.canonical_event).toBeUndefined();
        expect(be.salt).toBeUndefined();
        expect(be.amount).toBeUndefined();
      }
    });

    test('event database and private ledger are separate files', () => {
      const eventDbPath = require('../../src/ledger-prototype/database').getDatabasePath();
      const privateLedgerPath = getPrivateLedgerPath();
      expect(fs.existsSync(eventDbPath)).toBe(true);
      expect(fs.existsSync(privateLedgerPath)).toBe(true);
      expect(eventDbPath).not.toBe(privateLedgerPath);
    });
  });

  describe('Block Retrieval', () => {
    test('getBlock retrieves correct block', () => {
      for (const event of SIMULATED_EVENTS) {
        insertEvent(event);
      }

      buildBlocks({ batchSize: 2 });

      const block = getBlock(1);
      expect(block).toBeDefined();
      expect(block.block_number).toBe(1);
      expect(block.block_hash).toBeDefined();
    });

    test('getAllBlocks returns blocks in order', () => {
      for (const event of SIMULATED_EVENTS) {
        insertEvent(event);
      }

      buildBlocks({ batchSize: 2 });

      const blocks = getAllBlocks();
      expect(blocks.length).toBeGreaterThanOrEqual(2);
      expect(blocks[0].block_number).toBe(1);
      expect(blocks[1].block_number).toBe(2);
    });

    test('getBlockEvents returns events for a block with leaf indices', () => {
      for (const event of SIMULATED_EVENTS) {
        insertEvent(event);
      }

      buildBlocks({ batchSize: 2 });

      const events = getBlockEvents(1);
      expect(events.length).toBe(2);
      expect(events[0].event_id).toBe('EVT-SIM-001');
      expect(events[0].leaf_index).toBe(0);
      expect(events[1].event_id).toBe('EVT-SIM-002');
      expect(events[1].leaf_index).toBe(1);
    });
  });

  describe('Block Hash Verification', () => {
    test('verifyBlockHash returns valid for correct block', () => {
      for (const event of SIMULATED_EVENTS) {
        insertEvent(event);
      }

      buildBlocks({ batchSize: 2 });

      const result = verifyBlockHash(1);
      expect(result.valid).toBe(true);
    });

    test('verifyBlockHash returns invalid for tampered block', () => {
      for (const event of SIMULATED_EVENTS) {
        insertEvent(event);
      }

      buildBlocks({ batchSize: 2 });

      const ledgerDb = require('../../src/ledger-prototype/block.service').getPrivateLedgerDb();
      ledgerDb.prepare('UPDATE ledger_blocks SET merkle_root = ? WHERE block_number = 1')
        .run('0'.repeat(64));

      const result = verifyBlockHash(1);
      expect(result.valid).toBe(false);
    });

    test('verifyBlockHash returns invalid for non-existent block', () => {
      for (const event of SIMULATED_EVENTS) {
        insertEvent(event);
      }

      buildBlocks({ batchSize: 2 });

      const result = verifyBlockHash(999);
      expect(result.valid).toBe(false);
      expect(result.reason).toBe('Block not found');
    });
  });

  describe('Configurable Batch Sizes', () => {
    test('supports batch size of 1 (each event in own block)', () => {
      for (const event of SIMULATED_EVENTS) {
        insertEvent(event);
      }

      const blocks = buildBlocks({ batchSize: 1 });
      expect(blocks.length).toBe(3);
      expect(blocks[0].eventCount).toBe(1);
      expect(blocks[1].eventCount).toBe(1);
      expect(blocks[2].eventCount).toBe(1);
    });

    test('supports batch size of 3 (all events in one block)', () => {
      for (const event of SIMULATED_EVENTS) {
        insertEvent(event);
      }

      const blocks = buildBlocks({ batchSize: 3 });
      expect(blocks.length).toBe(1);
      expect(blocks[0].eventCount).toBe(3);
    });
  });

  describe('Incremental meal event commitment', () => {
    test('appends after existing blocks without rebuilding and is idempotent', () => {
      for (const event of SIMULATED_EVENTS) insertEvent(event);
      const originalBlocks = buildBlocks({ batchSize: 2 });
      const originalHeaders = getAllBlocks().map((block) => ({
        blockNumber: block.block_number,
        blockHash: block.block_hash,
        previousBlockHash: block.previous_block_hash,
      }));

      const mealEvent = {
        eventId: 'MEAL-EVT-BLOCK-APPEND',
        organisationRef: 'org-test',
        sequenceNumber: 99,
        eventType: 'MEAL_DISTRIBUTION_VERIFIED',
        sourceRecordReference: 'MEAL-EVT-BLOCK-APPEND',
        occurredAt: '2026-12-20T10:00:00Z',
        simulated: true,
        mealCount: 42,
      };
      insertEvent(mealEvent);
      const appended = appendEventToLedger(mealEvent.eventId);
      const repeated = appendEventToLedger(mealEvent.eventId);

      expect(originalBlocks.length).toBe(originalHeaders.length);
      expect(getAllBlocks().slice(0, originalHeaders.length).map((block) => ({
        blockNumber: block.block_number,
        blockHash: block.block_hash,
        previousBlockHash: block.previous_block_hash,
      }))).toEqual(originalHeaders);
      expect(appended).toMatchObject({ created: true, blockNumber: originalHeaders.length + 1 });
      expect(repeated).toMatchObject({ created: false, blockNumber: appended.blockNumber, blockHash: appended.blockHash });
      expect(getBlock(appended.blockNumber).previous_block_hash).toBe(originalHeaders.at(-1).blockHash);
      expect(getBlockEvents(appended.blockNumber).filter((event) => event.event_id === mealEvent.eventId)).toHaveLength(1);
      expect(verifyBlockHash(appended.blockNumber).valid).toBe(true);
      expect(verifyBlockChain().valid).toBe(true);
    });
  });
});
