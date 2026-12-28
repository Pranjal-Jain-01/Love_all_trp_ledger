/**
 * Jest Tests for Merkle Proof Service
 *
 * Tests cover:
 * 1. Proof for the first leaf verifies
 * 2. Proof for the second leaf verifies
 * 3. Proof for the last leaf verifies
 * 4. Proof for an odd-numbered tree verifies
 * 5. Proof for a single-leaf tree verifies
 * 6. Modified event hash causes failure
 * 7. Modified sibling hash causes failure
 * 8. Modified sibling order causes failure
 * 9. Incorrect Merkle root causes failure
 * 10. Invalid proof structure is rejected
 */

const { initializeDatabase, closeDatabase, getDatabase } = require('../../src/ledger-prototype/database');
const { insertEvent, getEventVerificationData, getAllEvents, clearAllEvents } = require('../../src/ledger-prototype/eventRepository');
const { generateMerkleProof, verifyMerkleProofAgainstRoot, generateProofFromBlock } = require('../../src/ledger-prototype/merkleProof.service');
const { buildMerkleTree, computeLeafHash } = require('../../src/ledger-prototype/merkleTree.service');
const { SIMULATED_EVENTS } = require('../../src/ledger-prototype/seedEvents');
const { initializePrivateLedger, buildBlocks, closePrivateLedger, clearAllBlocks, getPrivateLedgerDb } = require('../../src/ledger-prototype/block.service');

const crypto = require('crypto');
const { createIsolatedDatabases } = require('./isolatedDatabases');
let isolatedDatabases;

function generateTestHash(seed) {
  return crypto.createHash('sha256').update(`test-${seed}`).digest('hex');
}

describe('Merkle Proof Service', () => {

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

  describe('Proof Generation', () => {
    test('generates proof for first leaf in two-leaf tree', () => {
      const hash1 = generateTestHash('evt-1');
      const hash2 = generateTestHash('evt-2');
      const events = [
        { eventId: 'EVT-001', eventHash: hash1, sequenceNumber: 1 },
        { eventId: 'EVT-002', eventHash: hash2, sequenceNumber: 2 }
      ];

      const proof = generateMerkleProof('EVT-001', events, 1);

      expect(proof.eventId).toBe('EVT-001');
      expect(proof.eventHash).toBe(hash1);
      expect(proof.leafHash).toBe(computeLeafHash(hash1));
      expect(proof.leafIndex).toBe(0);
      expect(proof.leafCount).toBe(2);
      expect(proof.siblings.length).toBe(1);
      expect(proof.siblings[0].position).toBe('RIGHT');
      expect(proof.merkleRoot).toBeDefined();
      expect(proof.blockNumber).toBe(1);
    });

    test('generates proof for second leaf in two-leaf tree', () => {
      const hash1 = generateTestHash('evt-1');
      const hash2 = generateTestHash('evt-2');
      const events = [
        { eventId: 'EVT-001', eventHash: hash1, sequenceNumber: 1 },
        { eventId: 'EVT-002', eventHash: hash2, sequenceNumber: 2 }
      ];

      const proof = generateMerkleProof('EVT-002', events, 1);

      expect(proof.eventId).toBe('EVT-002');
      expect(proof.leafIndex).toBe(1);
      expect(proof.siblings[0].position).toBe('LEFT');
    });

    test('generates proof for last leaf in three-leaf tree (odd duplication)', () => {
      const hash1 = generateTestHash('evt-1');
      const hash2 = generateTestHash('evt-2');
      const hash3 = generateTestHash('evt-3');
      const events = [
        { eventId: 'EVT-001', eventHash: hash1, sequenceNumber: 1 },
        { eventId: 'EVT-002', eventHash: hash2, sequenceNumber: 2 },
        { eventId: 'EVT-003', eventHash: hash3, sequenceNumber: 3 }
      ];

      const proof = generateMerkleProof('EVT-003', events, 1);

      expect(proof.eventId).toBe('EVT-003');
      expect(proof.leafIndex).toBe(2);
      expect(proof.leafCount).toBe(3);
      expect(proof.siblings.length).toBe(2);
      // For odd leaf duplication, last leaf is LEFT in pair (C,C), sibling (duplicate) is on RIGHT
      expect(proof.siblings[0].position).toBe('RIGHT');
    });

    test('generates proof for single-leaf tree', () => {
      const hash1 = generateTestHash('evt-1');
      const events = [
        { eventId: 'EVT-001', eventHash: hash1, sequenceNumber: 1 }
      ];

      const proof = generateMerkleProof('EVT-001', events, 1);

      expect(proof.leafCount).toBe(1);
      expect(proof.leafIndex).toBe(0);
      expect(proof.siblings.length).toBe(0); // No siblings for single leaf
      expect(proof.merkleRoot).toBe(proof.leafHash);
    });

    test('throws for event not in list', () => {
      const events = [
        { eventId: 'EVT-001', eventHash: generateTestHash('evt-1'), sequenceNumber: 1 }
      ];

      expect(() => generateMerkleProof('EVT-999', events, 1))
        .toThrow('Event EVT-999 not found in event list');
    });

    test('includes domain separation info in proof', () => {
      const events = [
        { eventId: 'EVT-001', eventHash: generateTestHash('evt-1'), sequenceNumber: 1 }
      ];

      const proof = generateMerkleProof('EVT-001', events, 1);

      expect(proof.hashAlgorithm).toBe('SHA-256');
      expect(proof.pairingRule).toBe('duplicate-last-if-odd');
      expect(proof.domainSeparation.leaf).toBe('0x00');
      expect(proof.domainSeparation.parent).toBe('0x01');
    });
  });

  describe('Proof Verification Against Root', () => {
    test('valid proof verifies against correct root', () => {
      const events = [
        { eventId: 'EVT-001', eventHash: generateTestHash('evt-1'), sequenceNumber: 1 },
        { eventId: 'EVT-002', eventHash: generateTestHash('evt-2'), sequenceNumber: 2 }
      ];

      const proof = generateMerkleProof('EVT-001', events, 1);
      const tree = buildMerkleTree(events);

      const result = verifyMerkleProofAgainstRoot(proof, tree.merkleRoot);
      expect(result.valid).toBe(true);
    });

    test('proof with mismatched root fails', () => {
      const events = [
        { eventId: 'EVT-001', eventHash: generateTestHash('evt-1'), sequenceNumber: 1 },
        { eventId: 'EVT-002', eventHash: generateTestHash('evt-2'), sequenceNumber: 2 }
      ];

      const proof = generateMerkleProof('EVT-001', events, 1);

      const result = verifyMerkleProofAgainstRoot(proof, '0'.repeat(64));
      expect(result.valid).toBe(false);
      expect(result.reason).toContain('does not match expected root');
    });

    test('rejects invalid proof structure', () => {
      const result = verifyMerkleProofAgainstRoot(null, 'a'.repeat(64));
      expect(result.valid).toBe(false);
    });
  });

  describe('Proof Verification with Tampering', () => {
    test('modified event hash in proof causes failure', () => {
      const events = [
        { eventId: 'EVT-001', eventHash: generateTestHash('evt-1'), sequenceNumber: 1 },
        { eventId: 'EVT-002', eventHash: generateTestHash('evt-2'), sequenceNumber: 2 }
      ];

      const proof = generateMerkleProof('EVT-001', events, 1);
      const tree = buildMerkleTree(events);

      // Tamper with event hash in proof
      proof.eventHash = '0'.repeat(64);

      const result = verifyMerkleProofAgainstRoot(proof, tree.merkleRoot);
      expect(result.valid).toBe(false);
    });

    test('modified sibling hash causes failure', () => {
      const events = [
        { eventId: 'EVT-001', eventHash: generateTestHash('evt-1'), sequenceNumber: 1 },
        { eventId: 'EVT-002', eventHash: generateTestHash('evt-2'), sequenceNumber: 2 }
      ];

      const proof = generateMerkleProof('EVT-001', events, 1);
      const tree = buildMerkleTree(events);

      // Tamper with sibling hash
      proof.siblings[0].hash = '0'.repeat(64);

      const result = verifyMerkleProofAgainstRoot(proof, tree.merkleRoot);
      expect(result.valid).toBe(false);
    });

    test('modified sibling order (position) causes failure', () => {
      const events = [
        { eventId: 'EVT-001', eventHash: generateTestHash('evt-1'), sequenceNumber: 1 },
        { eventId: 'EVT-002', eventHash: generateTestHash('evt-2'), sequenceNumber: 2 }
      ];

      const proof = generateMerkleProof('EVT-001', events, 1);
      const tree = buildMerkleTree(events);

      // Flip sibling position
      proof.siblings[0].position = 'LEFT';

      const result = verifyMerkleProofAgainstRoot(proof, tree.merkleRoot);
      expect(result.valid).toBe(false);
    });

    test('incorrect Merkle root in proof causes failure', () => {
      const events = [
        { eventId: 'EVT-001', eventHash: generateTestHash('evt-1'), sequenceNumber: 1 },
        { eventId: 'EVT-002', eventHash: generateTestHash('evt-2'), sequenceNumber: 2 }
      ];

      const proof = generateMerkleProof('EVT-001', events, 1);
      const tree = buildMerkleTree(events);

      // Tamper with root in proof
      proof.merkleRoot = '0'.repeat(64);

      const result = verifyMerkleProofAgainstRoot(proof, tree.merkleRoot);
      expect(result.valid).toBe(false);
    });

    test('rejects completely invalid proof structure', () => {
      const result = verifyMerkleProofAgainstRoot({}, 'a'.repeat(64));
      expect(result.valid).toBe(false);

      const result2 = verifyMerkleProofAgainstRoot({ leafHash: 'a'.repeat(64) }, 'b'.repeat(64));
      expect(result2.valid).toBe(false);
    });
  });

  describe('Integration with Real Events', () => {
    test('generates and verifies proof for real seeded events', () => {
      // Seed events
      for (const event of SIMULATED_EVENTS) {
        insertEvent(event);
      }

      // Build blocks
      const blocks = buildBlocks({ batchSize: 2 });
      expect(blocks.length).toBeGreaterThanOrEqual(2);

      // Get event hashes from database
      const eventsWithHashes = SIMULATED_EVENTS.map(event => {
        const verificationData = getEventVerificationData(event.eventId);
        return {
          eventId: event.eventId,
          eventHash: verificationData.hash,
          sequenceNumber: event.sequenceNumber
        };
      });

      // Generate proof for EVT-SIM-001 (in block 1)
      const proof = generateMerkleProof('EVT-SIM-001', eventsWithHashes.slice(0, 2), 1);

      // Verify against block 1's Merkle root
      const block1 = blocks[0];
      const result = verifyMerkleProofAgainstRoot(proof, block1.merkleRoot);

      expect(result.valid).toBe(true);
    });

    test('generates and verifies proof for EVT-SIM-003 (in block 2)', () => {
      for (const event of SIMULATED_EVENTS) {
        insertEvent(event);
      }

      const blocks = buildBlocks({ batchSize: 2 });

      const eventsWithHashes = SIMULATED_EVENTS.map(event => {
        const verificationData = getEventVerificationData(event.eventId);
        return {
          eventId: event.eventId,
          eventHash: verificationData.hash,
          sequenceNumber: event.sequenceNumber
        };
      });

      // EVT-SIM-003 is in block 2 (alone, so single-leaf tree)
      const proof = generateMerkleProof('EVT-SIM-003', eventsWithHashes.slice(2, 3), 2);

      const block2 = blocks[1];
      const result = verifyMerkleProofAgainstRoot(proof, block2.merkleRoot);

      expect(result.valid).toBe(true);
      expect(proof.leafCount).toBe(1);
    });

    test('proof for EVT-SIM-002 (second leaf in block 1) verifies', () => {
      for (const event of SIMULATED_EVENTS) {
        insertEvent(event);
      }

      const blocks = buildBlocks({ batchSize: 2 });

      const eventsWithHashes = SIMULATED_EVENTS.map(event => {
        const verificationData = getEventVerificationData(event.eventId);
        return {
          eventId: event.eventId,
          eventHash: verificationData.hash,
          sequenceNumber: event.sequenceNumber
        };
      });

      const proof = generateMerkleProof('EVT-SIM-002', eventsWithHashes.slice(0, 2), 1);
      const block1 = blocks[0];

      const result = verifyMerkleProofAgainstRoot(proof, block1.merkleRoot);
      expect(result.valid).toBe(true);
    });
  });
});
