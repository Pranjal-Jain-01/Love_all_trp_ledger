/**
 * Signature Service for Ledger Prototype - Task 3
 *
 * Implements dual digital signatures for block finalisation using Ed25519.
 * Two separate simulated identities:
 * - Foundation Signer (FOUNDATION role)
 * - Independent Witness (INDEPENDENT_WITNESS role)
 *
 * Both must sign the exact same block hash for a block to become FINAL.
 */

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const {
  initializePrivateLedger,
  assertSafeToResetDatabase,
  getPrivateLedgerDb,
  getInitializedPrivateLedgerDb,
  getBlock,
  computeBlockHash,
  GENESIS_PREVIOUS_HASH,
  BLOCK_VERSION,
  PAIRING_RULE
} = require('./block.service');
const { loadKeyPair, loadPublicKeyReadOnly } = require('./generateKeys');

// Signer roles
const SIGNER_ROLES = {
  FOUNDATION: 'FOUNDATION',
  INDEPENDENT_WITNESS: 'INDEPENDENT_WITNESS'
};

// Signature algorithm
const SIGNATURE_ALGORITHM = 'ED25519';
const HASH_ALGORITHM = 'sha256';
const HASH_ENCODING = 'hex';

// Signature verification status
const VERIFICATION_STATUS = {
  VERIFIED: 'VERIFIED',
  INVALID: 'INVALID',
  PENDING: 'PENDING'
};

// Block status
const BLOCK_STATUS = {
  PENDING_SIGNATURES: 'PENDING_SIGNATURES',
  FINAL: 'FINAL'
};

/**
 * Initialize signature database table
 * Called during private ledger initialization
 */
function initializeSignatureTable() {
  const ledgerDb = initializePrivateLedger();

  ledgerDb.exec(`
    CREATE TABLE IF NOT EXISTS block_signatures (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      block_number INTEGER NOT NULL,
      signer_id TEXT NOT NULL,
      signer_role TEXT NOT NULL CHECK (signer_role IN ('FOUNDATION', 'INDEPENDENT_WITNESS')),
      key_fingerprint TEXT NOT NULL,
      algorithm TEXT NOT NULL DEFAULT 'ED25519',
      signed_block_hash TEXT NOT NULL,
      signature TEXT NOT NULL,
      signed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      verification_status TEXT NOT NULL DEFAULT 'PENDING' CHECK (verification_status IN ('VERIFIED', 'INVALID', 'PENDING')),
      FOREIGN KEY (block_number) REFERENCES ledger_blocks(block_number),
      UNIQUE(block_number, signer_role)
    );

    CREATE INDEX IF NOT EXISTS idx_block_signatures_block ON block_signatures(block_number);
    CREATE INDEX IF NOT EXISTS idx_block_signatures_role ON block_signatures(signer_role);
  `);

  // Add status column to ledger_blocks if not exists
  try {
    ledgerDb.exec(`
      ALTER TABLE ledger_blocks ADD COLUMN status TEXT NOT NULL DEFAULT 'PENDING_SIGNATURES'
        CHECK (status IN ('PENDING_SIGNATURES', 'FINAL'));
    `);
  } catch (error) {
    // Column might already exist, ignore
    if (!error.message.includes('duplicate column')) {
      console.warn('Could not add status column:', error.message);
    }
  }

  console.log('✅ Signature database tables initialized');
}

/**
 * Gets the private key for a specific signer role
 * @param {string} role - Signer role (FOUNDATION or INDEPENDENT_WITNESS)
 * @returns {string} Private key in PEM format
 */
function getSignerPrivateKey(role) {
  const keyPair = loadKeyPair(role);
  return keyPair.privateKey;
}

/**
 * Gets the public key for a specific signer role
 * @param {string} role - Signer role (FOUNDATION or INDEPENDENT_WITNESS)
 * @returns {string} Public key in PEM format
 */
function getSignerPublicKey(role) {
  const keyPair = loadKeyPair(role);
  return keyPair.publicKey;
}

/**
 * Gets the key fingerprint for a specific signer role
 * @param {string} role - Signer role
 * @returns {string} Key fingerprint
 */
function getSignerFingerprint(role) {
  const keyPair = loadKeyPair(role);
  return keyPair.fingerprint;
}

/**
 * Validates that a block exists and is not already finalised
 * @param {number} blockNumber - Block number
 * @returns {Object} Block object
 * @throws {Error} If block not found or already finalised
 */
function validateBlockForSigning(blockNumber) {
  const block = getBlock(blockNumber);
  if (!block) {
    throw new Error(`Block ${blockNumber} not found`);
  }

  if (block.status === BLOCK_STATUS.FINAL) {
    throw new Error(`Block ${blockNumber} is already FINAL and cannot be signed`);
  }

  return block;
}

/**
 * Recomputes the block hash from stored header and verifies it matches stored hash
 * @param {Object} block - Block object from database
 * @returns {boolean} True if hash matches
 */
function verifyBlockHashIntegrity(block) {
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

  try {
    const computedHash = computeBlockHash(header);
    if (typeof block.block_hash !== 'string' || !/^[0-9a-f]{64}$/.test(block.block_hash)) return false;
    const computedBytes = Buffer.from(computedHash, HASH_ENCODING);
    const storedBytes = Buffer.from(block.block_hash, HASH_ENCODING);
    return computedBytes.length === 32 && storedBytes.length === 32 &&
      crypto.timingSafeEqual(computedBytes, storedBytes);
  } catch (error) {
    return false;
  }
}

/**
 * Verifies the entire block chain up to and including this block
 * @param {number} blockNumber - Block number to verify up to
 * @returns {boolean} True if chain is valid
 */
function verifyBlockChainIntegrity(blockNumber) {
  const { verifyBlockChain } = require('./block.service');
  const result = verifyBlockChain();
  return result.valid;
}

/**
 * Signs a block as the Foundation Signer
 * @param {number} blockNumber - Block number to sign
 * @returns {Object} Signing result with signature details
 */
function signBlockAsFoundation(blockNumber) {
  return signBlock(blockNumber, SIGNER_ROLES.FOUNDATION);
}

/**
 * Signs a block as the Independent Witness
 * @param {number} blockNumber - Block number to sign
 * @returns {Object} Signing result with signature details
 */
function signBlockAsWitness(blockNumber) {
  return signBlock(blockNumber, SIGNER_ROLES.INDEPENDENT_WITNESS);
}

/**
 * Core signing function for a specific role
 * @param {number} blockNumber - Block number to sign
 * @param {string} role - Signer role (FOUNDATION or INDEPENDENT_WITNESS)
 * @returns {Object} Signing result
 */
function signBlock(blockNumber, role) {
  // Validate role
  if (!Object.values(SIGNER_ROLES).includes(role)) {
    throw new Error(`Invalid signer role: ${role}. Must be FOUNDATION or INDEPENDENT_WITNESS`);
  }

  const ledgerDb = getPrivateLedgerDb();

  // Validate block exists and is not finalised
  const block = validateBlockForSigning(blockNumber);

  // Verify block hash integrity
  if (!verifyBlockHashIntegrity(block)) {
    throw new Error(`Block ${blockNumber} hash integrity check failed - block may have been tampered with`);
  }

  // Verify block chain integrity
  if (!verifyBlockChainIntegrity(blockNumber)) {
    throw new Error(`Block chain integrity check failed up to block ${blockNumber}`);
  }

  // Get the exact 32-byte block hash to sign
  const blockHashBuffer = Buffer.from(block.block_hash, HASH_ENCODING);
  if (blockHashBuffer.length !== 32) {
    throw new Error(`Invalid block hash length: ${blockHashBuffer.length} bytes (expected 32)`);
  }

  // Load private key for this role
  const privateKey = getSignerPrivateKey(role);

  // Sign the block hash using Ed25519
  const signature = crypto.sign(null, blockHashBuffer, privateKey);

  // Verify the signature immediately using corresponding public key
  const publicKey = getSignerPublicKey(role);
  const isValid = crypto.verify(null, blockHashBuffer, publicKey, signature);

  if (!isValid) {
    throw new Error(`Signature verification failed immediately after signing for ${role}`);
  }

  // Get key fingerprint
  const fingerprint = getSignerFingerprint(role);

  // Store signature in database using transaction
  const insertSignature = ledgerDb.prepare(`
    INSERT INTO block_signatures (block_number, signer_id, signer_role, key_fingerprint,
                                  algorithm, signed_block_hash, signature, verification_status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  try {
    const transaction = ledgerDb.transaction(() => {
      insertSignature.run(
        blockNumber,
        `SIMULATED_${role}_SIGNER`,
        role,
        fingerprint,
        SIGNATURE_ALGORITHM,
        block.block_hash,
        signature.toString(HASH_ENCODING),
        VERIFICATION_STATUS.VERIFIED
      );
    });

    transaction();
  } catch (error) {
    if (error.message.includes('UNIQUE constraint failed')) {
      throw new Error(`${role} has already signed block ${blockNumber}`);
    }
    throw error;
  }

  console.log(`✅ Block ${blockNumber} signed by ${role}`);
  console.log(`   Fingerprint: ${fingerprint}`);
  console.log(`   Signature: ${signature.toString(HASH_ENCODING).substring(0, 32)}...`);
  console.log(`   Block Hash: ${block.block_hash}`);

  return {
    success: true,
    blockNumber,
    role,
    signerId: `SIMULATED_${role}_SIGNER`,
    fingerprint,
    algorithm: SIGNATURE_ALGORITHM,
    signedBlockHash: block.block_hash,
    signature: signature.toString(HASH_ENCODING),
    signedAt: new Date().toISOString(),
    verificationStatus: VERIFICATION_STATUS.VERIFIED
  };
}

/**
 * Verifies a Foundation signature for a block
 * @param {number} blockNumber - Block number
 * @returns {Object} Verification result
 */
function verifyFoundationSignature(blockNumber) {
  return verifySignature(blockNumber, SIGNER_ROLES.FOUNDATION);
}

/**
 * Verifies a Witness signature for a block
 * @param {number} blockNumber - Block number
 * @returns {Object} Verification result
 */
function verifyWitnessSignature(blockNumber) {
  return verifySignature(blockNumber, SIGNER_ROLES.INDEPENDENT_WITNESS);
}

/**
 * Verifies a stored signature without changing any persisted verification status.
 * Intended for append-only lifecycle demonstrations and audit reads.
 * @param {number} blockNumber
 * @param {string} role
 * @returns {Object} Verification result
 */
function verifySignatureReadOnly(blockNumber, role) {
  if (!Object.values(SIGNER_ROLES).includes(role)) {
    throw new Error(`Invalid signer role: ${role}`);
  }

  const ledgerDb = getInitializedPrivateLedgerDb();
  const signatureRecord = ledgerDb.prepare(`
    SELECT * FROM block_signatures WHERE block_number = ? AND signer_role = ?
  `).get(blockNumber, role);
  if (!signatureRecord) {
    return {
      valid: false,
      role,
      blockNumber,
      reason: `No ${role} signature found for block ${blockNumber}`,
      status: 'MISSING'
    };
  }

  const block = ledgerDb.prepare(
    'SELECT * FROM ledger_blocks WHERE block_number = ?'
  ).get(blockNumber);
  if (!block) {
    return {
      valid: false,
      role,
      blockNumber,
      reason: `Block ${blockNumber} not found`,
      status: 'ERROR'
    };
  }
  const publicKey = loadPublicKeyReadOnly(role);
  const trustedFingerprint = crypto.createHash('sha256')
    .update(Buffer.from(publicKey, 'utf8')).digest('hex').substring(0, 16).toUpperCase();
  if (signatureRecord.signed_block_hash !== block.block_hash) {
    return {
      valid: false,
      role,
      blockNumber,
      reason: 'Signed block hash does not match current block hash',
      status: VERIFICATION_STATUS.INVALID,
      signedHash: signatureRecord.signed_block_hash,
      currentHash: block.block_hash
    };
  }

  if (typeof block.block_hash !== 'string' || !/^[0-9a-f]{64}$/.test(block.block_hash) ||
      typeof signatureRecord.signature !== 'string' || !/^[0-9a-f]{128}$/.test(signatureRecord.signature) ||
      signatureRecord.algorithm !== SIGNATURE_ALGORITHM || signatureRecord.key_fingerprint !== trustedFingerprint) {
    return {
      valid: false, role, blockNumber, fingerprint: trustedFingerprint,
      reason: 'Signature or signer metadata has invalid encoding or does not match the trusted key',
      status: VERIFICATION_STATUS.INVALID
    };
  }

  const blockHashBuffer = Buffer.from(block.block_hash, HASH_ENCODING);
  const signatureBuffer = Buffer.from(signatureRecord.signature, HASH_ENCODING);
  let valid = false;
  try {
    valid = crypto.verify(null, blockHashBuffer, publicKey, signatureBuffer);
  } catch (error) {
    valid = false;
  }

  return {
    valid,
    role,
    blockNumber,
    signerId: signatureRecord.signer_id,
    fingerprint: trustedFingerprint,
    algorithm: signatureRecord.algorithm,
    signedBlockHash: signatureRecord.signed_block_hash,
    signedAt: signatureRecord.signed_at,
    status: valid ? VERIFICATION_STATUS.VERIFIED : VERIFICATION_STATUS.INVALID,
    reason: valid ? 'Signature verified successfully' : 'Signature verification failed'
  };
}

function verifyFoundationSignatureReadOnly(blockNumber) {
  return verifySignatureReadOnly(blockNumber, SIGNER_ROLES.FOUNDATION);
}

function verifyWitnessSignatureReadOnly(blockNumber) {
  return verifySignatureReadOnly(blockNumber, SIGNER_ROLES.INDEPENDENT_WITNESS);
}

/**
 * Core signature verification function
 * @param {number} blockNumber - Block number
 * @param {string} role - Signer role to verify
 * @returns {Object} Verification result
 */
function verifySignature(blockNumber, role) {
  if (!Object.values(SIGNER_ROLES).includes(role)) {
    throw new Error(`Invalid signer role: ${role}`);
  }

  const ledgerDb = getPrivateLedgerDb();

  // Get signature from database
  const signatureRecord = ledgerDb.prepare(`
    SELECT * FROM block_signatures WHERE block_number = ? AND signer_role = ?
  `).get(blockNumber, role);

  if (!signatureRecord) {
    return {
      valid: false,
      role,
      blockNumber,
      reason: `No ${role} signature found for block ${blockNumber}`,
      status: 'MISSING'
    };
  }

  // Get the block
  const block = getBlock(blockNumber);
  if (!block) {
    return {
      valid: false,
      role,
      blockNumber,
      reason: `Block ${blockNumber} not found`,
      status: 'ERROR'
    };
  }

  // Verify the signed block hash matches the current block hash
  if (signatureRecord.signed_block_hash !== block.block_hash) {
    // Update verification status
    ledgerDb.prepare(`
      UPDATE block_signatures SET verification_status = ? WHERE id = ?
    `).run(VERIFICATION_STATUS.INVALID, signatureRecord.id);

    return {
      valid: false,
      role,
      blockNumber,
      reason: `Signed block hash does not match current block hash (block may have been modified)`,
      status: VERIFICATION_STATUS.INVALID,
      signedHash: signatureRecord.signed_block_hash,
      currentHash: block.block_hash
    };
  }

  // Verify against the configured role key and bind the stored fingerprint to
  // that key. A database-provided fingerprint alone is not signer identity.
  const publicKey = getSignerPublicKey(role);
  const trustedFingerprint = crypto.createHash('sha256')
    .update(Buffer.from(publicKey, 'utf8')).digest('hex').substring(0, 16).toUpperCase();
  if (typeof block.block_hash !== 'string' || !/^[0-9a-f]{64}$/.test(block.block_hash) ||
      typeof signatureRecord.signature !== 'string' || !/^[0-9a-f]{128}$/.test(signatureRecord.signature) ||
      signatureRecord.algorithm !== SIGNATURE_ALGORITHM || signatureRecord.key_fingerprint !== trustedFingerprint) {
    ledgerDb.prepare('UPDATE block_signatures SET verification_status = ? WHERE id = ?')
      .run(VERIFICATION_STATUS.INVALID, signatureRecord.id);
    return {
      valid: false,
      role,
      blockNumber,
      fingerprint: trustedFingerprint,
      reason: 'Signature or signer metadata has invalid encoding or does not match the configured key',
      status: VERIFICATION_STATUS.INVALID
    };
  }
  const blockHashBuffer = Buffer.from(block.block_hash, HASH_ENCODING);
  const signatureBuffer = Buffer.from(signatureRecord.signature, HASH_ENCODING);

  let isValid;
  try {
    isValid = crypto.verify(null, blockHashBuffer, publicKey, signatureBuffer);
  } catch (error) {
    isValid = false;
  }

  const status = isValid ? VERIFICATION_STATUS.VERIFIED : VERIFICATION_STATUS.INVALID;

  // Update verification status in database
  ledgerDb.prepare(`
    UPDATE block_signatures SET verification_status = ? WHERE id = ?
  `).run(status, signatureRecord.id);

  return {
    valid: isValid,
    role,
    blockNumber,
    signerId: signatureRecord.signer_id,
    fingerprint: trustedFingerprint,
    algorithm: signatureRecord.algorithm,
    signedBlockHash: signatureRecord.signed_block_hash,
    signedAt: signatureRecord.signed_at,
    status,
    reason: isValid ? 'Signature verified successfully' : 'Signature verification failed'
  };
}

/**
 * Verifies both signatures for a block
 * @param {number} blockNumber - Block number
 * @returns {Object} Combined verification result
 */
function verifyBothSignatures(blockNumber) {
  const foundationResult = verifyFoundationSignature(blockNumber);
  const witnessResult = verifyWitnessSignature(blockNumber);

  const bothValid = foundationResult.valid && witnessResult.valid;
  const bothVerified = foundationResult.status === VERIFICATION_STATUS.VERIFIED &&
                       witnessResult.status === VERIFICATION_STATUS.VERIFIED;

  // Check they are different identities
  const differentIdentities = foundationResult.fingerprint !== witnessResult.fingerprint;

  return {
    blockNumber,
    foundation: foundationResult,
    witness: witnessResult,
    bothValid,
    bothVerified,
    differentIdentities,
    canFinalise: bothValid && bothVerified && differentIdentities
  };
}

/**
 * Checks if a block can be finalised (all 9 conditions)
 * @param {number} blockNumber - Block number
 * @returns {Object} Finalisation check result
 */
function checkFinalisationConditions(blockNumber) {
  const ledgerDb = getPrivateLedgerDb();
  const block = getBlock(blockNumber);

  if (!block) {
    return {
      canFinalise: false,
      reason: `Block ${blockNumber} not found`,
      checks: {}
    };
  }

  const bothSignatures = verifyBothSignatures(blockNumber);

  // All 9 conditions
  const checks = {
    // 1. Foundation signature exists
    foundationSignatureExists: bothSignatures.foundation.status !== 'MISSING',
    // 2. Witness signature exists
    witnessSignatureExists: bothSignatures.witness.status !== 'MISSING',
    // 3. Foundation signature is valid
    foundationSignatureValid: bothSignatures.foundation.valid,
    // 4. Witness signature is valid
    witnessSignatureValid: bothSignatures.witness.valid,
    // 5. Two signatures belong to different signer identities
    differentSignerIdentities: bothSignatures.differentIdentities,
    // 6. Their key fingerprints are different
    differentKeyFingerprints: bothSignatures.foundation.fingerprint !== bothSignatures.witness.fingerprint,
    // 7. Both signatures refer to the exact same stored block hash
    sameBlockHash: bothSignatures.foundation.signedBlockHash === bothSignatures.witness.signedBlockHash &&
                   bothSignatures.foundation.signedBlockHash === block.block_hash,
    // 8. Stored block hash matches recomputed block hash
    blockHashMatches: verifyBlockHashIntegrity(block),
    // 9. Block's Merkle root and previous-block hash are valid (chain integrity)
    chainIntegrityValid: verifyBlockChainIntegrity(blockNumber)
  };

  const allChecksPass = Object.values(checks).every(v => v === true);

  return {
    blockNumber,
    canFinalise: allChecksPass,
    currentStatus: block.status,
    checks,
    bothSignatures,
    reason: allChecksPass ? 'All finalisation conditions met' : 'One or more finalisation conditions failed'
  };
}

/**
 * Finalises a block if all conditions are met
 * @param {number} blockNumber - Block number
 * @returns {Object} Finalisation result
 */
function finaliseBlock(blockNumber) {
  const ledgerDb = getPrivateLedgerDb();

  // Check all conditions
  const conditions = checkFinalisationConditions(blockNumber);

  if (!conditions.canFinalise) {
    return {
      success: false,
      blockNumber,
      reason: conditions.reason,
      checks: conditions.checks
    };
  }

  // Update block status to FINAL using transaction
  const updateBlock = ledgerDb.prepare(`
    UPDATE ledger_blocks SET status = ? WHERE block_number = ?
  `);

  const transaction = ledgerDb.transaction(() => {
    updateBlock.run(BLOCK_STATUS.FINAL, blockNumber);
  });

  try {
    transaction();
  } catch (error) {
    return {
      success: false,
      blockNumber,
      reason: `Failed to update block status: ${error.message}`,
      checks: conditions.checks
    };
  }

  console.log(`🎉 Block ${blockNumber} FINALISED!`);
  console.log(`   Both signatures verified and all conditions met.`);

  return {
    success: true,
    blockNumber,
    status: BLOCK_STATUS.FINAL,
    checks: conditions.checks,
    foundationSignature: conditions.bothSignatures.foundation,
    witnessSignature: conditions.bothSignatures.witness,
    reason: 'Block finalised successfully - both signatures verified'
  };
}

/**
 * Gets all signatures for a block
 * @param {number} blockNumber - Block number
 * @returns {Array<Object>} Array of signature records
 */
function getBlockSignatures(blockNumber) {
  const ledgerDb = getPrivateLedgerDb();
  return ledgerDb.prepare(`
    SELECT * FROM block_signatures WHERE block_number = ? ORDER BY signer_role
  `).all(blockNumber);
}

/**
 * Gets the current status of a block with signature info
 * @param {number} blockNumber - Block number
 * @returns {Object} Block status with signature details
 */
function getBlockStatus(blockNumber) {
  const block = getBlock(blockNumber);
  if (!block) {
    return { valid: false, reason: `Block ${blockNumber} not found` };
  }

  const signatures = getBlockSignatures(blockNumber);
  const bothSignatures = verifyBothSignatures(blockNumber);
  const conditions = checkFinalisationConditions(blockNumber);

  let statusLabel;
  if (block.status === BLOCK_STATUS.FINAL) {
    statusLabel = 'FINAL';
  } else if (bothSignatures.foundation.valid && bothSignatures.witness.valid) {
    statusLabel = 'BOTH_SIGNED';
  } else if (bothSignatures.foundation.valid) {
    statusLabel = 'FOUNDATION_SIGNED';
  } else if (bothSignatures.witness.valid) {
    statusLabel = 'WITNESS_SIGNED';
  } else {
    statusLabel = 'AWAITING_SIGNATURES';
  }

  return {
    blockNumber: block.block_number,
    blockHash: block.block_hash,
    blockStatus: block.status,
    statusLabel,
    signatures: signatures.map(s => ({
      role: s.signer_role,
      fingerprint: s.key_fingerprint,
      algorithm: s.algorithm,
      signedAt: s.signed_at,
      verificationStatus: s.verification_status,
      signature: s.signature.substring(0, 32) + '...' // Truncated for display
    })),
    verification: {
      foundation: bothSignatures.foundation,
      witness: bothSignatures.witness,
      bothValid: bothSignatures.bothValid,
      canFinalise: conditions.canFinalise
    },
    finalisationChecks: conditions.checks
  };
}

/**
 * Resets a block's signatures and status (for testing only)
 * @param {number} blockNumber - Block number
 * @returns {Object} Reset result
 */
function resetBlockSignatures(blockNumber) {
  assertSafeToResetDatabase();
  const ledgerDb = getPrivateLedgerDb();

  const transaction = ledgerDb.transaction(() => {
    ledgerDb.prepare('DELETE FROM block_signatures WHERE block_number = ?').run(blockNumber);
    ledgerDb.prepare('UPDATE ledger_blocks SET status = ? WHERE block_number = ?').run(BLOCK_STATUS.PENDING_SIGNATURES, blockNumber);
  });

  transaction();

  return {
    success: true,
    blockNumber,
    message: `Signatures and status reset for block ${blockNumber}`
  };
}

module.exports = {
  // Constants
  SIGNER_ROLES,
  SIGNATURE_ALGORITHM,
  VERIFICATION_STATUS,
  BLOCK_STATUS,

  // Initialization
  initializeSignatureTable,

  // Key access
  getSignerPrivateKey,
  getSignerPublicKey,
  getSignerFingerprint,

  // Signing
  signBlockAsFoundation,
  signBlockAsWitness,
  signBlock,

  // Verification
  verifyFoundationSignature,
  verifyWitnessSignature,
  verifySignatureReadOnly,
  verifyFoundationSignatureReadOnly,
  verifyWitnessSignatureReadOnly,
  verifySignature,
  verifyBothSignatures,

  // Finalisation
  checkFinalisationConditions,
  finaliseBlock,

  // Queries
  getBlockSignatures,
  getBlockStatus,
  resetBlockSignatures
};
