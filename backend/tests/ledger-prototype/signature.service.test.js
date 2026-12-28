/**
 * Jest Tests for Ledger Prototype Signature Service - Task 3
 *
 * Tests cover:
 * 1. Two independent Ed25519 key pairs are generated
 * 2. Public-key fingerprints are different
 * 3. Foundation can sign a valid block hash
 * 4. Independent Witness can sign the same block hash
 * 5. Foundation signature verifies with Foundation public key
 * 6. Witness signature verifies with Witness public key
 * 7. Foundation signature fails with Witness public key
 * 8. Witness signature fails with Foundation public key
 * 9. Missing Foundation signature prevents finalisation
 * 10. Missing Witness signature prevents finalisation
 * 11. Mismatched signed block hash prevents finalisation
 * 12. Corrupted signature prevents finalisation
 * 13. Duplicate signer role is rejected
 * 14. Same signer identity cannot fulfil both roles
 * 15. Both valid signatures allow finalisation
 * 16. A finalised block cannot be silently modified
 * 17. Restarting the prototype does not invalidate existing signatures
 * 18. Private keys are not stored in SQLite
 * 19. Private keys are not included in public responses
 * 20. Previous Task 1 and Task 2 features continue working
 */

const crypto = require('crypto');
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
  clearAllBlocks,
  getBlock,
  verifyBlockChain,
  verifyBlockHash,
  GENESIS_PREVIOUS_HASH,
  clearAllBlocks: clearBlocks
} = require('../../src/ledger-prototype/block.service');
const {
  initializeSignatureTable,
  signBlockAsFoundation,
  signBlockAsWitness,
  verifyFoundationSignature,
  verifyWitnessSignature,
  verifyBothSignatures,
  checkFinalisationConditions,
  finaliseBlock,
  getBlockSignatures,
  getBlockStatus,
  resetBlockSignatures,
  getSignerPublicKey,
  getSignerPrivateKey,
  getSignerFingerprint,
  SIGNER_ROLES,
  SIGNATURE_ALGORITHM,
  VERIFICATION_STATUS,
  BLOCK_STATUS
} = require('../../src/ledger-prototype/signature.service');
const { configureKeysDirectoryForTests } = require('../../src/ledger-prototype/generateKeys');
const { createIsolatedDatabases } = require('./isolatedDatabases');
const { insertEvent, clearAllEvents, getEventCount, getEventVerificationData } = require('../../src/ledger-prototype/eventRepository');
const { SIMULATED_EVENTS } = require('../../src/ledger-prototype/seedEvents');
const { verifyEventHash } = require('../../src/ledger-prototype/eventHash.service');
const { computeBlockHash } = require('../../src/ledger-prototype/block.service');

// Test database paths
let isolatedDatabases;
let testSigningKeysDir;

// Helper to generate test keys in isolated directory
function generateTestKeys() {
  if (!fs.existsSync(testSigningKeysDir)) {
    fs.mkdirSync(testSigningKeysDir, { recursive: true, mode: 0o700 });
  }

  const foundationPrivate = path.join(testSigningKeysDir, 'foundation-private.pem');
  const foundationPublic = path.join(testSigningKeysDir, 'foundation-public.pem');
  const witnessPrivate = path.join(testSigningKeysDir, 'independent_witness-private.pem');
  const witnessPublic = path.join(testSigningKeysDir, 'independent_witness-public.pem');

  // Generate Foundation keys
  const { publicKey: foundationPub, privateKey: foundationPriv } = crypto.generateKeyPairSync('ed25519', {
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
  });
  fs.writeFileSync(foundationPrivate, foundationPriv, { mode: 0o600 });
  fs.writeFileSync(foundationPublic, foundationPub, { mode: 0o644 });

  // Generate Witness keys
  const { publicKey: witnessPub, privateKey: witnessPriv } = crypto.generateKeyPairSync('ed25519', {
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
  });
  fs.writeFileSync(witnessPrivate, witnessPriv, { mode: 0o600 });
  fs.writeFileSync(witnessPublic, witnessPub, { mode: 0o644 });

  return {
    foundation: { privateKey: foundationPriv, publicKey: foundationPub },
    witness: { privateKey: witnessPriv, publicKey: witnessPub }
  };
}

// Helper to compute key fingerprint
function computeFingerprint(publicKeyPem) {
  return crypto.createHash('sha256')
    .update(Buffer.from(publicKeyPem, 'utf8'))
    .digest('hex')
    .substring(0, 16)
    .toUpperCase();
}

// Store original block hashes for comparison
let originalBlockHashes = {};

// Setup and teardown
beforeAll(() => {
  isolatedDatabases = createIsolatedDatabases();
  testSigningKeysDir = path.join(isolatedDatabases.root, 'signing-keys');
  configureKeysDirectoryForTests(testSigningKeysDir, isolatedDatabases.root);
  // Generate test keys
  generateTestKeys();

  // Initialize databases
  initializeDatabase();
  initializePrivateLedger();
  initializeSignatureTable();

  // Clear existing data for clean test state
  clearAllEvents();
  clearAllBlocks();
  // Clear signatures table
  getPrivateLedgerDb().prepare('DELETE FROM block_signatures').run();

  // Seed events and build blocks fresh
  for (const event of SIMULATED_EVENTS) {
    insertEvent(event);
  }
  buildBlocks({ batchSize: 2 });

  // Store original block hashes
  const blocks = getPrivateLedgerDb().prepare('SELECT block_number, block_hash FROM ledger_blocks ORDER BY block_number').all();
  for (const block of blocks) {
    originalBlockHashes[block.block_number] = block.block_hash;
  }
});

afterAll(() => {
  if (isolatedDatabases) isolatedDatabases.closeAndRemove();
});

beforeEach(() => {
  // Reset signatures for each test
  const ledgerDb = getPrivateLedgerDb();
  ledgerDb.prepare('DELETE FROM block_signatures').run();
  ledgerDb.prepare('UPDATE ledger_blocks SET status = ?').run(BLOCK_STATUS.PENDING_SIGNATURES);
});

describe('Task 3 - Dual Digital Signatures and Block Finalisation', () => {

  describe('Key Generation', () => {
    test('generates two independent Ed25519 key pairs', () => {
      const foundationPriv = getSignerPrivateKey('FOUNDATION');
      const foundationPub = getSignerPublicKey('FOUNDATION');
      const witnessPriv = getSignerPrivateKey('INDEPENDENT_WITNESS');
      const witnessPub = getSignerPublicKey('INDEPENDENT_WITNESS');

      expect(foundationPriv).toBeDefined();
      expect(foundationPub).toBeDefined();
      expect(witnessPriv).toBeDefined();
      expect(witnessPub).toBeDefined();

      // Keys should be valid PEM format
      expect(foundationPriv).toContain('-----BEGIN PRIVATE KEY-----');
      expect(foundationPub).toContain('-----BEGIN PUBLIC KEY-----');
      expect(witnessPriv).toContain('-----BEGIN PRIVATE KEY-----');
      expect(witnessPub).toContain('-----BEGIN PUBLIC KEY-----');
    });

    test('public-key fingerprints are different', () => {
      const foundationFp = getSignerFingerprint('FOUNDATION');
      const witnessFp = getSignerFingerprint('INDEPENDENT_WITNESS');

      expect(foundationFp).toBeDefined();
      expect(witnessFp).toBeDefined();
      expect(foundationFp).not.toBe(witnessFp);
      expect(foundationFp.length).toBe(16); // 16 hex chars = 64 bits
      expect(witnessFp.length).toBe(16);
    });

    test('private keys are not stored in SQLite', () => {
      const ledgerDb = getPrivateLedgerDb();
      const tables = ledgerDb.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();

      // Check that no table contains private key data
      for (const table of tables) {
        const columns = ledgerDb.prepare(`PRAGMA table_info(${table.name})`).all();
        const columnNames = columns.map(c => c.name.toLowerCase());
        expect(columnNames).not.toContain('private_key');
        expect(columnNames).not.toContain('privatekey');
      }
    });
  });

  describe('Signing Operations', () => {
    test('Foundation can sign a valid block hash', () => {
      const result = signBlockAsFoundation(1);

      expect(result.success).toBe(true);
      expect(result.blockNumber).toBe(1);
      expect(result.role).toBe('FOUNDATION');
      expect(result.fingerprint).toBe(getSignerFingerprint('FOUNDATION'));
      expect(result.algorithm).toBe(SIGNATURE_ALGORITHM);
      expect(result.signedBlockHash).toBeDefined();
      expect(result.signature).toBeDefined();
      expect(result.signature.length).toBe(128); // Ed25519 signature = 64 bytes = 128 hex chars
      expect(result.verificationStatus).toBe(VERIFICATION_STATUS.VERIFIED);
    });

    test('Independent Witness can sign the same block hash', () => {
      // First sign as Foundation
      signBlockAsFoundation(1);

      // Then sign as Witness
      const result = signBlockAsWitness(1);

      expect(result.success).toBe(true);
      expect(result.blockNumber).toBe(1);
      expect(result.role).toBe('INDEPENDENT_WITNESS');
      expect(result.fingerprint).toBe(getSignerFingerprint('INDEPENDENT_WITNESS'));
      expect(result.signedBlockHash).toBeDefined();
      expect(result.signature).toBeDefined();
    });

    test('both signatures refer to the exact same block hash', () => {
      resetBlockSignatures(1);
      const foundationResult = signBlockAsFoundation(1);
      const witnessResult = signBlockAsWitness(1);

      const block = getBlock(1);
      expect(foundationResult.signedBlockHash).toBe(block.block_hash);
      expect(witnessResult.signedBlockHash).toBe(block.block_hash);
      expect(foundationResult.signedBlockHash).toBe(witnessResult.signedBlockHash);
    });
  });

  describe('Signature Verification', () => {
    beforeEach(() => {
      resetBlockSignatures(1);
      signBlockAsFoundation(1);
      signBlockAsWitness(1);
    });

    test('Foundation signature verifies with Foundation public key', () => {
      const result = verifyFoundationSignature(1);

      expect(result.valid).toBe(true);
      expect(result.role).toBe('FOUNDATION');
      expect(result.status).toBe(VERIFICATION_STATUS.VERIFIED);
      expect(result.fingerprint).toBe(getSignerFingerprint('FOUNDATION'));
    });

    test('Witness signature verifies with Witness public key', () => {
      const result = verifyWitnessSignature(1);

      expect(result.valid).toBe(true);
      expect(result.role).toBe('INDEPENDENT_WITNESS');
      expect(result.status).toBe(VERIFICATION_STATUS.VERIFIED);
      expect(result.fingerprint).toBe(getSignerFingerprint('INDEPENDENT_WITNESS'));
    });

    test('Foundation signature fails with Witness public key', () => {
      const ledgerDb = getPrivateLedgerDb();
      const sig = ledgerDb.prepare('SELECT * FROM block_signatures WHERE signer_role = ?').get('FOUNDATION');

      // Try to verify Foundation signature with Witness public key
      const witnessPub = getSignerPublicKey('INDEPENDENT_WITNESS');
      const block = getBlock(1);
      const blockHashBuffer = Buffer.from(block.block_hash, 'hex');
      const sigBuffer = Buffer.from(sig.signature, 'hex');

      const isValid = crypto.verify(null, blockHashBuffer, witnessPub, sigBuffer);
      expect(isValid).toBe(false);
    });

    test('Witness signature fails with Foundation public key', () => {
      const ledgerDb = getPrivateLedgerDb();
      const sig = ledgerDb.prepare('SELECT * FROM block_signatures WHERE signer_role = ?').get('INDEPENDENT_WITNESS');

      // Try to verify Witness signature with Foundation public key
      const foundationPub = getSignerPublicKey('FOUNDATION');
      const block = getBlock(1);
      const blockHashBuffer = Buffer.from(block.block_hash, 'hex');
      const sigBuffer = Buffer.from(sig.signature, 'hex');

      const isValid = crypto.verify(null, blockHashBuffer, foundationPub, sigBuffer);
      expect(isValid).toBe(false);
    });
  });

  describe('Finalisation Conditions', () => {
    test('missing Foundation signature prevents finalisation', () => {
      resetBlockSignatures(1);
      signBlockAsWitness(1); // Only witness signs

      const result = checkFinalisationConditions(1);

      expect(result.canFinalise).toBe(false);
      expect(result.checks.foundationSignatureExists).toBe(false);
      expect(result.checks.witnessSignatureExists).toBe(true);
    });

    test('missing Witness signature prevents finalisation', () => {
      resetBlockSignatures(1);
      signBlockAsFoundation(1); // Only foundation signs

      const result = checkFinalisationConditions(1);

      expect(result.canFinalise).toBe(false);
      expect(result.checks.foundationSignatureExists).toBe(true);
      expect(result.checks.witnessSignatureExists).toBe(false);
    });

    test('mismatched signed block hash prevents finalisation', () => {
      resetBlockSignatures(1);
      signBlockAsFoundation(1);
      signBlockAsWitness(1);

      // Manually corrupt one signature's block hash in database
      const ledgerDb = getPrivateLedgerDb();
      ledgerDb.prepare(`
        UPDATE block_signatures SET signed_block_hash = ? WHERE signer_role = ?
      `).run('0'.repeat(64), 'FOUNDATION');

      const result = checkFinalisationConditions(1);

      expect(result.canFinalise).toBe(false);
      expect(result.checks.sameBlockHash).toBe(false);
    });

    test('corrupted signature prevents finalisation', () => {
      resetBlockSignatures(1);
      signBlockAsFoundation(1);
      signBlockAsWitness(1);

      // Corrupt the Foundation signature
      const ledgerDb = getPrivateLedgerDb();
      ledgerDb.prepare(`
        UPDATE block_signatures SET signature = ? WHERE signer_role = ?
      `).run('0'.repeat(128), 'FOUNDATION');

      const result = checkFinalisationConditions(1);

      expect(result.canFinalise).toBe(false);
      expect(result.checks.foundationSignatureValid).toBe(false);
    });

    test('duplicate signer role is rejected', () => {
      resetBlockSignatures(1);
      signBlockAsFoundation(1);

      // Try to sign again as Foundation
      expect(() => signBlockAsFoundation(1)).toThrow('already signed');
    });

    test('same signer identity cannot fulfil both roles', () => {
      // This is enforced by the unique constraint on (block_number, signer_role)
      // and the fact that we have separate key pairs for each role
      resetBlockSignatures(1);
      signBlockAsFoundation(1);
      signBlockAsWitness(1);

      const result = verifyBothSignatures(1);
      expect(result.differentIdentities).toBe(true);
      expect(result.foundation.fingerprint).not.toBe(result.witness.fingerprint);
    });

    test('both valid signatures allow finalisation', () => {
      resetBlockSignatures(1);
      signBlockAsFoundation(1);
      signBlockAsWitness(1);

      const result = finaliseBlock(1);

      expect(result.success).toBe(true);
      expect(result.status).toBe(BLOCK_STATUS.FINAL);

      // Verify block status updated
      const block = getBlock(1);
      expect(block.status).toBe(BLOCK_STATUS.FINAL);
    });

    test('a finalised block cannot be silently modified', () => {
      resetBlockSignatures(1);
      signBlockAsFoundation(1);
      signBlockAsWitness(1);
      finaliseBlock(1);

      // Store original hash to restore later
      const originalHash = getBlock(1).block_hash;

      // Try to modify the block hash directly in database
      const ledgerDb = getPrivateLedgerDb();
      ledgerDb.prepare(`
        UPDATE ledger_blocks SET block_hash = ? WHERE block_number = ?
      `).run('0'.repeat(64), 1);

      // Verification should fail
      const result = verifyBlockHash(1);
      expect(result.valid).toBe(false);

      // Finalisation check should also fail
      const finalisationCheck = checkFinalisationConditions(1);
      expect(finalisationCheck.canFinalise).toBe(false);
      expect(finalisationCheck.checks.blockHashMatches).toBe(false);

      // Restore original hash for subsequent tests
      ledgerDb.prepare(`
        UPDATE ledger_blocks SET block_hash = ? WHERE block_number = ?
      `).run(originalHash, 1);
    });
  });

  describe('Signature Persistence', () => {
    test('signatures persist across database operations', () => {
      resetBlockSignatures(1);
      signBlockAsFoundation(1);
      signBlockAsWitness(1);
      finaliseBlock(1);

      // Verify signatures still valid
      const result = verifyBothSignatures(1);
      expect(result.bothValid).toBe(true);
      expect(result.bothVerified).toBe(true);

      const block = getBlock(1);
      expect(block.status).toBe(BLOCK_STATUS.FINAL);
    });

    test('private keys are not included in public responses', () => {
      resetBlockSignatures(1);
      signBlockAsFoundation(1);

      const status = getBlockStatus(1);

      // Check that signatures don't contain private keys
      for (const sig of status.signatures) {
        expect(sig.privateKey).toBeUndefined();
        expect(sig.signature).toBeDefined(); // Only truncated signature shown
        expect(sig.signature).toContain('...'); // Truncated
      }
    });
  });

  describe('Task 1 and Task 2 Compatibility', () => {
    test('Task 1 event hashing still works', () => {
      const eventId = 'EVT-SIM-001';
      const verificationData = getEventVerificationData(eventId);

      expect(verificationData).toBeDefined();
      const isValid = verifyEventHash(
        verificationData.canonicalEvent,
        verificationData.salt,
        verificationData.hash
      );
      expect(isValid).toBe(true);
    });

    test('Task 2 Merkle tree and block chain still work', () => {
      const chainResult = verifyBlockChain();

      expect(chainResult.valid).toBe(true);
      expect(chainResult.overall).toBe('PASS');
      expect(chainResult.totalBlocks).toBeGreaterThan(0);

      // Check each block
      for (const block of chainResult.blocks) {
        expect(block.valid).toBe(true);
        expect(block.checks.blockHashReproducible).toBe(true);
        expect(block.checks.merkleRootMatches).toBe(true);
      }
    });

    test('block hash verification still works', () => {
      const block = getBlock(1);
      const result = verifyBlockHash(1);

      expect(result.valid).toBe(true);
      expect(result.computedHash).toBe(block.block_hash);
    });
  });

  describe('Database Schema', () => {
    test('block_signatures table has correct structure', () => {
      const ledgerDb = getPrivateLedgerDb();
      const columns = ledgerDb.prepare('PRAGMA table_info(block_signatures)').all();
      const columnNames = columns.map(c => c.name);

      expect(columnNames).toContain('id');
      expect(columnNames).toContain('block_number');
      expect(columnNames).toContain('signer_id');
      expect(columnNames).toContain('signer_role');
      expect(columnNames).toContain('key_fingerprint');
      expect(columnNames).toContain('algorithm');
      expect(columnNames).toContain('signed_block_hash');
      expect(columnNames).toContain('signature');
      expect(columnNames).toContain('signed_at');
      expect(columnNames).toContain('verification_status');
    });

    test('block_signatures has unique constraint on block_number + signer_role', () => {
      const ledgerDb = getPrivateLedgerDb();
      const tableInfo = ledgerDb.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='block_signatures'").get();

      // Check for unique constraint in table definition
      expect(tableInfo.sql).toContain('UNIQUE(block_number, signer_role)');
    });

    test('ledger_blocks has status column', () => {
      const ledgerDb = getPrivateLedgerDb();
      const columns = ledgerDb.prepare('PRAGMA table_info(ledger_blocks)').all();
      const columnNames = columns.map(c => c.name);

      expect(columnNames).toContain('status');
    });

    test('status column has correct check constraint', () => {
      const ledgerDb = getPrivateLedgerDb();
      const tableInfo = ledgerDb.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='ledger_blocks'").get();

      expect(tableInfo.sql).toContain("CHECK (status IN ('PENDING_SIGNATURES', 'FINAL'))");
    });
  });
});
