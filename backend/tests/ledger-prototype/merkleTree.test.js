/**
 * Jest Tests for Merkle Tree Service
 *
 * Tests cover:
 * 1. One leaf produces a valid root
 * 2. Two leaves produce the correct root
 * 3. Three leaves use the documented duplicate-last-leaf rule
 * 4. Five leaves handle odd levels consistently
 * 5. Identical inputs produce identical roots
 * 6. Different event hashes produce different roots
 * 7. Empty input is rejected
 * 8. Invalid hash formats are rejected
 * 9. Event ordering is deterministic
 */

const { buildMerkleTree, computeLeafHash, computeParentHash, getProofSiblings, verifyMerkleProof, validateHash } = require('../../src/ledger-prototype/merkleTree.service');
const crypto = require('crypto');

// Helper to generate valid 64-char hex hashes for testing
function generateTestHash(seed) {
  return crypto.createHash('sha256').update(`test-${seed}`).digest('hex');
}

describe('Merkle Tree Service', () => {

  describe('Hash Validation', () => {
    test('accepts valid 64-char hex hash', () => {
      const hash = 'a'.repeat(64);
      expect(() => validateHash(hash)).not.toThrow();
    });

    test('rejects non-string input', () => {
      expect(() => validateHash(123)).toThrow('Invalid hash format');
    });

    test('rejects wrong length', () => {
      expect(() => validateHash('abc')).toThrow('Invalid hash format');
      expect(() => validateHash('a'.repeat(63))).toThrow('Invalid hash format');
      expect(() => validateHash('a'.repeat(65))).toThrow('Invalid hash format');
    });

    test('rejects non-hex characters', () => {
      expect(() => validateHash('g'.repeat(64))).toThrow('Invalid hash format');
      expect(() => validateHash('a'.repeat(63) + 'g')).toThrow('Invalid hash format');
    });
  });

  describe('Leaf Hash Computation', () => {
    test('computes deterministic leaf hash from event hash', () => {
      const eventHash = generateTestHash('event-1');
      const leafHash1 = computeLeafHash(eventHash);
      const leafHash2 = computeLeafHash(eventHash);
      expect(leafHash1).toBe(leafHash2);
      expect(leafHash1.length).toBe(64);
      expect(leafHash1).toMatch(/^[0-9a-f]{64}$/);
    });

    test('different event hashes produce different leaf hashes', () => {
      const leaf1 = computeLeafHash(generateTestHash('event-1'));
      const leaf2 = computeLeafHash(generateTestHash('event-2'));
      expect(leaf1).not.toBe(leaf2);
    });

    test('rejects invalid event hash format', () => {
      expect(() => computeLeafHash('invalid')).toThrow('Invalid hash format');
    });
  });

  describe('Parent Hash Computation', () => {
    test('computes deterministic parent hash from two children', () => {
      const left = generateTestHash('left');
      const right = generateTestHash('right');
      const parent1 = computeParentHash(left, right);
      const parent2 = computeParentHash(left, right);
      expect(parent1).toBe(parent2);
      expect(parent1.length).toBe(64);
    });

    test('order matters: left/right produces different hash', () => {
      const left = generateTestHash('left');
      const right = generateTestHash('right');
      const parent1 = computeParentHash(left, right);
      const parent2 = computeParentHash(right, left);
      expect(parent1).not.toBe(parent2);
    });

    test('rejects invalid hash formats', () => {
      expect(() => computeParentHash('invalid', 'valid')).toThrow('Invalid hash format');
      expect(() => computeParentHash('valid', 'invalid')).toThrow('Invalid hash format');
    });
  });

  describe('Merkle Tree Building', () => {
    test('one leaf produces valid root (leaf hash becomes root)', () => {
      const events = [
        { eventId: 'EVT-001', eventHash: generateTestHash('evt-1'), sequenceNumber: 1 }
      ];

      const tree = buildMerkleTree(events);

      expect(tree.leafCount).toBe(1);
      expect(tree.merkleRoot).toBe(tree.leaves[0].leafHash);
      expect(tree.levels.length).toBe(1);
      expect(tree.levels[0].length).toBe(1);
    });

    test('two leaves produce correct root', () => {
      const hash1 = generateTestHash('evt-1');
      const hash2 = generateTestHash('evt-2');
      const events = [
        { eventId: 'EVT-001', eventHash: hash1, sequenceNumber: 1 },
        { eventId: 'EVT-002', eventHash: hash2, sequenceNumber: 2 }
      ];

      const tree = buildMerkleTree(events);

      expect(tree.leafCount).toBe(2);
      expect(tree.levels.length).toBe(2);
      expect(tree.levels[0].length).toBe(2); // leaf level
      expect(tree.levels[1].length).toBe(1); // root level

      // Root should be parent of the two leaves
      const expectedRoot = computeParentHash(
        computeLeafHash(hash1),
        computeLeafHash(hash2)
      );
      expect(tree.merkleRoot).toBe(expectedRoot);
    });

    test('three leaves use duplicate-last-leaf rule', () => {
      const hash1 = generateTestHash('evt-1');
      const hash2 = generateTestHash('evt-2');
      const hash3 = generateTestHash('evt-3');
      const events = [
        { eventId: 'EVT-001', eventHash: hash1, sequenceNumber: 1 },
        { eventId: 'EVT-002', eventHash: hash2, sequenceNumber: 2 },
        { eventId: 'EVT-003', eventHash: hash3, sequenceNumber: 3 }
      ];

      const tree = buildMerkleTree(events);

      expect(tree.leafCount).toBe(3);
      expect(tree.levels.length).toBe(3);
      expect(tree.levels[0].length).toBe(3); // leaf level: 3 leaves
      expect(tree.levels[1].length).toBe(2); // level 1: Hash(A,B), Hash(C,C)
      expect(tree.levels[2].length).toBe(1); // root level

      // Verify the odd-leaf duplication: Hash(C, C)
      const leaf1 = computeLeafHash(hash1);
      const leaf2 = computeLeafHash(hash2);
      const leaf3 = computeLeafHash(hash3);
      const level1_1 = computeParentHash(leaf1, leaf2); // Hash(A, B)
      const level1_2 = computeParentHash(leaf3, leaf3); // Hash(C, C) - duplicated
      const expectedRoot = computeParentHash(level1_1, level1_2);

      expect(tree.merkleRoot).toBe(expectedRoot);
      expect(tree.pairingRule).toBe('duplicate-last-if-odd');
    });

    test('five leaves handle odd levels consistently', () => {
      const events = [
        { eventId: 'EVT-001', eventHash: generateTestHash('evt-1'), sequenceNumber: 1 },
        { eventId: 'EVT-002', eventHash: generateTestHash('evt-2'), sequenceNumber: 2 },
        { eventId: 'EVT-003', eventHash: generateTestHash('evt-3'), sequenceNumber: 3 },
        { eventId: 'EVT-004', eventHash: generateTestHash('evt-4'), sequenceNumber: 4 },
        { eventId: 'EVT-005', eventHash: generateTestHash('evt-5'), sequenceNumber: 5 }
      ];

      const tree = buildMerkleTree(events);

      expect(tree.leafCount).toBe(5);
      // Level 0: 5 leaves
      // Level 1: 3 nodes (Hash(0,1), Hash(2,3), Hash(4,4))
      // Level 2: 2 nodes (Hash(0,1), Hash(2,2))
      // Level 3: 1 root
      expect(tree.levels[0].length).toBe(5);
      expect(tree.levels[1].length).toBe(3);
      expect(tree.levels[2].length).toBe(2);
      expect(tree.levels[3].length).toBe(1);
    });

    test('identical inputs produce identical roots', () => {
      const hash = generateTestHash('same');
      const events1 = [
        { eventId: 'EVT-001', eventHash: hash, sequenceNumber: 1 },
        { eventId: 'EVT-002', eventHash: hash, sequenceNumber: 2 }
      ];
      const events2 = [
        { eventId: 'EVT-001', eventHash: hash, sequenceNumber: 1 },
        { eventId: 'EVT-002', eventHash: hash, sequenceNumber: 2 }
      ];

      const tree1 = buildMerkleTree(events1);
      const tree2 = buildMerkleTree(events2);

      expect(tree1.merkleRoot).toBe(tree2.merkleRoot);
      expect(tree1.levels).toEqual(tree2.levels);
    });

    test('different event hashes produce different roots', () => {
      const events1 = [
        { eventId: 'EVT-001', eventHash: generateTestHash('a'), sequenceNumber: 1 },
        { eventId: 'EVT-002', eventHash: generateTestHash('b'), sequenceNumber: 2 }
      ];
      const events2 = [
        { eventId: 'EVT-001', eventHash: generateTestHash('c'), sequenceNumber: 1 },
        { eventId: 'EVT-002', eventHash: generateTestHash('d'), sequenceNumber: 2 }
      ];

      const tree1 = buildMerkleTree(events1);
      const tree2 = buildMerkleTree(events2);

      expect(tree1.merkleRoot).not.toBe(tree2.merkleRoot);
    });

    test('rejects empty event list', () => {
      expect(() => buildMerkleTree([])).toThrow('Cannot build Merkle tree from empty event list');
      expect(() => buildMerkleTree(null)).toThrow('Cannot build Merkle tree from empty event list');
    });

    test('rejects events with invalid hash formats', () => {
      const events = [
        { eventId: 'EVT-001', eventHash: 'invalid', sequenceNumber: 1 }
      ];
      expect(() => buildMerkleTree(events)).toThrow('Invalid hash format');
    });

    test('rejects events missing required fields', () => {
      const events = [
        { eventId: 'EVT-001', eventHash: generateTestHash('evt-1') } // missing sequenceNumber
      ];
      expect(() => buildMerkleTree(events)).toThrow('Each event must have eventId, eventHash, and sequenceNumber');
    });

    test('orders events by sequenceNumber then eventId', () => {
      const hash1 = generateTestHash('evt-1');
      const hash2 = generateTestHash('evt-2');
      const hash3 = generateTestHash('evt-3');

      // Insert in random order
      const events = [
        { eventId: 'EVT-003', eventHash: hash3, sequenceNumber: 3 },
        { eventId: 'EVT-001', eventHash: hash1, sequenceNumber: 1 },
        { eventId: 'EVT-002', eventHash: hash2, sequenceNumber: 2 }
      ];

      const tree = buildMerkleTree(events);

      // Leaves should be ordered by sequenceNumber
      expect(tree.leaves[0].eventId).toBe('EVT-001');
      expect(tree.leaves[1].eventId).toBe('EVT-002');
      expect(tree.leaves[2].eventId).toBe('EVT-003');
    });

    test('uses eventId as tie-breaker for same sequenceNumber', () => {
      const hash1 = generateTestHash('evt-1');
      const hash2 = generateTestHash('evt-2');

      const events = [
        { eventId: 'EVT-B', eventHash: hash2, sequenceNumber: 1 },
        { eventId: 'EVT-A', eventHash: hash1, sequenceNumber: 1 }
      ];

      const tree = buildMerkleTree(events);

      // Should be ordered by eventId when sequenceNumber is same
      expect(tree.leaves[0].eventId).toBe('EVT-A');
      expect(tree.leaves[1].eventId).toBe('EVT-B');
    });
  });

  describe('Proof Siblings', () => {
    test('gets correct siblings for first leaf in two-leaf tree', () => {
      const events = [
        { eventId: 'EVT-001', eventHash: generateTestHash('evt-1'), sequenceNumber: 1 },
        { eventId: 'EVT-002', eventHash: generateTestHash('evt-2'), sequenceNumber: 2 }
      ];
      const tree = buildMerkleTree(events);
      const siblings = getProofSiblings(tree, 0);

      expect(siblings.length).toBe(1);
      expect(siblings[0].position).toBe('RIGHT');
      expect(siblings[0].hash).toBe(tree.levels[0][1]); // leaf 1's hash
    });

    test('gets correct siblings for second leaf in two-leaf tree', () => {
      const events = [
        { eventId: 'EVT-001', eventHash: generateTestHash('evt-1'), sequenceNumber: 1 },
        { eventId: 'EVT-002', eventHash: generateTestHash('evt-2'), sequenceNumber: 2 }
      ];
      const tree = buildMerkleTree(events);
      const siblings = getProofSiblings(tree, 1);

      expect(siblings.length).toBe(1);
      expect(siblings[0].position).toBe('LEFT');
      expect(siblings[0].hash).toBe(tree.levels[0][0]); // leaf 0's hash
    });

    test('gets correct siblings for three-leaf tree (odd duplication)', () => {
      const events = [
        { eventId: 'EVT-001', eventHash: generateTestHash('evt-1'), sequenceNumber: 1 },
        { eventId: 'EVT-002', eventHash: generateTestHash('evt-2'), sequenceNumber: 2 },
        { eventId: 'EVT-003', eventHash: generateTestHash('evt-3'), sequenceNumber: 3 }
      ];
      const tree = buildMerkleTree(events);

      // Leaf 0 (first): sibling is leaf 1 (RIGHT), then sibling is Hash(C,C) (RIGHT)
      const siblings0 = getProofSiblings(tree, 0);
      expect(siblings0.length).toBe(2);
      expect(siblings0[0].position).toBe('RIGHT');
      expect(siblings0[1].position).toBe('RIGHT');

      // Leaf 2 (last, duplicated): original leaf is LEFT in pair (C,C), sibling is duplicate on RIGHT
      const siblings2 = getProofSiblings(tree, 2);
      expect(siblings2.length).toBe(2);
      expect(siblings2[0].position).toBe('RIGHT'); // sibling (duplicate) is on the right
      expect(siblings2[0].hash).toBe(tree.levels[0][2]); // leaf 2's hash (duplicated)
    });

    test('rejects invalid leaf index', () => {
      const events = [
        { eventId: 'EVT-001', eventHash: generateTestHash('evt-1'), sequenceNumber: 1 }
      ];
      const tree = buildMerkleTree(events);

      expect(() => getProofSiblings(tree, -1)).toThrow('Invalid leaf index');
      expect(() => getProofSiblings(tree, 1)).toThrow('Invalid leaf index');
    });
  });

  describe('Merkle Proof Verification', () => {
    test('valid proof verifies successfully', () => {
      const events = [
        { eventId: 'EVT-001', eventHash: generateTestHash('evt-1'), sequenceNumber: 1 },
        { eventId: 'EVT-002', eventHash: generateTestHash('evt-2'), sequenceNumber: 2 }
      ];
      const tree = buildMerkleTree(events);
      const siblings = getProofSiblings(tree, 0);

      const proof = {
        leafHash: tree.leaves[0].leafHash,
        siblings,
        merkleRoot: tree.merkleRoot
      };

      const result = verifyMerkleProof(proof);
      expect(result.valid).toBe(true);
      expect(result.reason).toContain('VALID');
    });

    test('modified leaf hash causes failure', () => {
      const events = [
        { eventId: 'EVT-001', eventHash: generateTestHash('evt-1'), sequenceNumber: 1 },
        { eventId: 'EVT-002', eventHash: generateTestHash('evt-2'), sequenceNumber: 2 }
      ];
      const tree = buildMerkleTree(events);
      const siblings = getProofSiblings(tree, 0);

      const proof = {
        leafHash: '0'.repeat(64), // wrong leaf hash
        siblings,
        merkleRoot: tree.merkleRoot
      };

      const result = verifyMerkleProof(proof);
      expect(result.valid).toBe(false);
      expect(result.reason).toContain('INVALID');
    });

    test('modified sibling hash causes failure', () => {
      const events = [
        { eventId: 'EVT-001', eventHash: generateTestHash('evt-1'), sequenceNumber: 1 },
        { eventId: 'EVT-002', eventHash: generateTestHash('evt-2'), sequenceNumber: 2 }
      ];
      const tree = buildMerkleTree(events);
      const siblings = getProofSiblings(tree, 0);

      const modifiedSiblings = [{ ...siblings[0], hash: '0'.repeat(64) }];

      const proof = {
        leafHash: tree.leaves[0].leafHash,
        siblings: modifiedSiblings,
        merkleRoot: tree.merkleRoot
      };

      const result = verifyMerkleProof(proof);
      expect(result.valid).toBe(false);
    });

    test('modified sibling order (position) causes failure', () => {
      const events = [
        { eventId: 'EVT-001', eventHash: generateTestHash('evt-1'), sequenceNumber: 1 },
        { eventId: 'EVT-002', eventHash: generateTestHash('evt-2'), sequenceNumber: 2 }
      ];
      const tree = buildMerkleTree(events);
      const siblings = getProofSiblings(tree, 0);

      // Flip position from RIGHT to LEFT
      const modifiedSiblings = [{ ...siblings[0], position: 'LEFT' }];

      const proof = {
        leafHash: tree.leaves[0].leafHash,
        siblings: modifiedSiblings,
        merkleRoot: tree.merkleRoot
      };

      const result = verifyMerkleProof(proof);
      expect(result.valid).toBe(false);
    });

    test('incorrect Merkle root causes failure', () => {
      const events = [
        { eventId: 'EVT-001', eventHash: generateTestHash('evt-1'), sequenceNumber: 1 },
        { eventId: 'EVT-002', eventHash: generateTestHash('evt-2'), sequenceNumber: 2 }
      ];
      const tree = buildMerkleTree(events);
      const siblings = getProofSiblings(tree, 0);

      const proof = {
        leafHash: tree.leaves[0].leafHash,
        siblings,
        merkleRoot: '0'.repeat(64) // wrong root
      };

      const result = verifyMerkleProof(proof);
      expect(result.valid).toBe(false);
    });

    test('rejects invalid proof structure', () => {
      expect(verifyMerkleProof(null).valid).toBe(false);
      expect(verifyMerkleProof({}).valid).toBe(false);
      expect(verifyMerkleProof({ leafHash: 'a' }).valid).toBe(false);
      expect(verifyMerkleProof({ leafHash: 'a'.repeat(64), siblings: [] }).valid).toBe(false);
      expect(verifyMerkleProof({ leafHash: 'a'.repeat(64), siblings: [], merkleRoot: 'b'.repeat(64) }).valid).toBe(false);
    });

    test('rejects invalid hash in proof', () => {
      const proof = {
        leafHash: 'invalid',
        siblings: [],
        merkleRoot: 'a'.repeat(64)
      };
      const result = verifyMerkleProof(proof);
      expect(result.valid).toBe(false);
    });

    test('rejects invalid sibling position', () => {
      const proof = {
        leafHash: 'a'.repeat(64),
        siblings: [{ hash: 'b'.repeat(64), position: 'MIDDLE' }],
        merkleRoot: 'c'.repeat(64)
      };
      const result = verifyMerkleProof(proof);
      expect(result.valid).toBe(false);
    });

    test('single leaf tree proof verifies', () => {
      const events = [
        { eventId: 'EVT-001', eventHash: generateTestHash('evt-1'), sequenceNumber: 1 }
      ];
      const tree = buildMerkleTree(events);
      const siblings = getProofSiblings(tree, 0);

      const proof = {
        leafHash: tree.leaves[0].leafHash,
        siblings,
        merkleRoot: tree.merkleRoot
      };

      const result = verifyMerkleProof(proof);
      expect(result.valid).toBe(true);
    });
  });
});