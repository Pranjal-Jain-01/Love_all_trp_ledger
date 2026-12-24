/**
 * Key Generation Script for Ledger Prototype - Task 3
 *
 * Generates two independent Ed25519 key pairs for dual signing:
 * 1. Foundation Signer (FOUNDATION role)
 * 2. Independent Witness (INDEPENDENT_WITNESS role)
 *
 * Keys are stored in PEM format in backend/data/signing-keys/
 * This directory must be in .gitignore.
 *
 * Run with: node src/ledger-prototype/generateKeys.js
 */

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

// Signing keys directory
const keysDir = path.join(__dirname, '..', '..', 'data', 'signing-keys');

// Ensure directory exists with restricted permissions
if (!fs.existsSync(keysDir)) {
  fs.mkdirSync(keysDir, { recursive: true, mode: 0o700 });
}

/**
 * Generates an Ed25519 key pair and saves to PEM files
 * @param {string} role - Role identifier (FOUNDATION or INDEPENDENT_WITNESS)
 * @returns {Object} Key metadata
 */
function generateKeyPair(role) {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('ed25519', {
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
  });

  const privateKeyPath = path.join(keysDir, `${role.toLowerCase()}-private.pem`);
  const publicKeyPath = path.join(keysDir, `${role.toLowerCase()}-public.pem`);

  // Check if keys already exist
  if (fs.existsSync(privateKeyPath) && fs.existsSync(publicKeyPath)) {
    console.log(`ℹ️  Keys for ${role} already exist, loading existing keys...`);
    const existingPrivateKey = fs.readFileSync(privateKeyPath, 'utf8');
    const existingPublicKey = fs.readFileSync(publicKeyPath, 'utf8');

    // Compute fingerprint
    const fingerprint = crypto.createHash('sha256')
      .update(Buffer.from(existingPublicKey, 'utf8'))
      .digest('hex')
      .substring(0, 16)
      .toUpperCase();

    return {
      role,
      privateKey: existingPrivateKey,
      publicKey: existingPublicKey,
      fingerprint
    };
  }

  // Save private key with restricted permissions
  fs.writeFileSync(privateKeyPath, privateKey, { mode: 0o600 });
  // Save public key
  fs.writeFileSync(publicKeyPath, publicKey, { mode: 0o644 });

  // Compute key fingerprint (SHA-256 of public key PEM, first 16 chars)
  const fingerprint = crypto.createHash('sha256')
    .update(Buffer.from(publicKey, 'utf8'))
    .digest('hex')
    .substring(0, 16)
    .toUpperCase();

  console.log(`✅ Generated ${role} key pair`);
  console.log(`   Private: ${privateKeyPath}`);
  console.log(`   Public:  ${publicKeyPath}`);
  console.log(`   Fingerprint: ${fingerprint}`);

  return {
    role,
    privateKey,
    publicKey,
    fingerprint
  };
}

/**
 * Loads an existing key pair
 * @param {string} role - Role identifier
 * @returns {Object} Key metadata
 */
function loadKeyPair(role) {
  const privateKeyPath = path.join(keysDir, `${role.toLowerCase()}-private.pem`);
  const publicKeyPath = path.join(keysDir, `${role.toLowerCase()}-public.pem`);

  if (!fs.existsSync(privateKeyPath) || !fs.existsSync(publicKeyPath)) {
    throw new Error(`Keys for ${role} not found. Run generateKeys.js first.`);
  }

  const privateKey = fs.readFileSync(privateKeyPath, 'utf8');
  const publicKey = fs.readFileSync(publicKeyPath, 'utf8');

  const fingerprint = crypto.createHash('sha256')
    .update(Buffer.from(publicKey, 'utf8'))
    .digest('hex')
    .substring(0, 16)
    .toUpperCase();

  return {
    role,
    privateKey,
    publicKey,
    fingerprint
  };
}

/**
 * Main key generation function
 */
function generateAllKeys() {
  console.log('🔐 LOVEALL LEDGER - KEY GENERATION (Task 3)\n');
  console.log('Generating two independent Ed25519 key pairs for dual signing...\n');

  // Generate Foundation Signer keys
  const foundation = generateKeyPair('FOUNDATION');

  // Generate Independent Witness keys
  const witness = generateKeyPair('INDEPENDENT_WITNESS');

  // Verify they are different
  if (foundation.fingerprint === witness.fingerprint) {
    console.error('❌ ERROR: Key fingerprints are identical! This should never happen.');
    process.exit(1);
  }

  console.log('\n📋 KEY SUMMARY:');
  console.log('┌─────────────────────────┬──────────────────────┬──────────────────────┐');
  console.log('│ Role                    │ Fingerprint          │ Files                │');
  console.log('├─────────────────────────┼──────────────────────┼──────────────────────┤');
  console.log(`│ Foundation Signer       │ ${foundation.fingerprint}         │ foundation-*.pem     │`);
  console.log(`│ Independent Witness     │ ${witness.fingerprint}         │ witness-*.pem        │`);
  console.log('└─────────────────────────┴──────────────────────┴──────────────────────┘');

  console.log('\n⚠️  SECURITY NOTES:');
  console.log('   • Private keys are stored in PEM format with restricted permissions (0o600)');
  console.log('   • Private keys are NEVER committed to Git (signing-keys/ is in .gitignore)');
  console.log('   • Private keys are NEVER logged or exposed in API responses');
  console.log('   • These are SIMULATED identities for prototype only');
  console.log('   • They do NOT represent real Foundation or witness credentials');

  console.log('\n✅ Key generation complete!');
  console.log('\n📁 Keys stored in:', keysDir);
  console.log('🔒 Private key permissions: 0o600 (owner read/write only)');

  return { foundation, witness };
}

// Run if executed directly
if (require.main === module) {
  try {
    generateAllKeys();
  } catch (error) {
    console.error('❌ Key generation failed:', error);
    process.exit(1);
  }
}

module.exports = {
  generateKeyPair,
  loadKeyPair,
  generateAllKeys,
  keysDir
};