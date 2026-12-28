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
const { validateTestMarker, validateIsolatedPath } = require('./isolatedTestPaths');

// Signing keys directory
const defaultKeysDir = path.join(__dirname, '..', '..', 'data', 'signing-keys');
let activeKeysDir = defaultKeysDir;
let isolatedTestRoot = null;

function configureKeysDirectoryForTests(candidatePath, rootPath) {
  const checked = validateIsolatedPath(candidatePath, rootPath, 'signing-keys', 'directory', { mustNotExist: true });
  validateTestMarker(rootPath);
  activeKeysDir = checked.targetPath;
  isolatedTestRoot = checked.rootPath;
  return activeKeysDir;
}

function getKeysDirectory() {
  if (activeKeysDir !== defaultKeysDir) {
    validateTestMarker(isolatedTestRoot);
    validateIsolatedPath(activeKeysDir, isolatedTestRoot, 'signing-keys', 'directory');
  }
  if (!fs.existsSync(activeKeysDir)) fs.mkdirSync(activeKeysDir, { recursive: true, mode: 0o700 });
  return activeKeysDir;
}

function assertTestKeyFilePath(filePath) {
  if (activeKeysDir === defaultKeysDir) return;
  const keysDirectory = getKeysDirectory();
  if (path.dirname(path.resolve(filePath)) !== keysDirectory) {
    throw new Error('Isolated test key file must be inside its configured key directory');
  }
  let stat;
  try {
    stat = fs.lstatSync(filePath);
  } catch (error) {
    if (error.code === 'ENOENT') return;
    throw error;
  }
  if (stat.isSymbolicLink() || !stat.isFile()) {
    throw new Error('Symlinked or non-file test signing keys are not allowed');
  }
  const realFile = fs.realpathSync.native ? fs.realpathSync.native(filePath) : fs.realpathSync(filePath);
  const realDirectory = fs.realpathSync.native ? fs.realpathSync.native(keysDirectory) : fs.realpathSync(keysDirectory);
  if (path.dirname(realFile) !== realDirectory) {
    throw new Error('Test signing key resolves outside its configured directory');
  }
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

  const keysDir = getKeysDirectory();
  const privateKeyPath = path.join(keysDir, `${role.toLowerCase()}-private.pem`);
  const publicKeyPath = path.join(keysDir, `${role.toLowerCase()}-public.pem`);
  assertTestKeyFilePath(privateKeyPath);
  assertTestKeyFilePath(publicKeyPath);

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
  const keysDir = getKeysDirectory();
  const privateKeyPath = path.join(keysDir, `${role.toLowerCase()}-private.pem`);
  const publicKeyPath = path.join(keysDir, `${role.toLowerCase()}-public.pem`);
  assertTestKeyFilePath(privateKeyPath);
  assertTestKeyFilePath(publicKeyPath);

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
 * Loads only an existing public key without creating the key directory or files.
 * Used by read-only signature verification, which must fail closed when setup is absent.
 */
function loadPublicKeyReadOnly(role) {
  if (role !== 'FOUNDATION' && role !== 'INDEPENDENT_WITNESS') {
    throw new Error('Invalid signer role');
  }

  let keysDir = activeKeysDir;
  if (activeKeysDir !== defaultKeysDir) {
    validateTestMarker(isolatedTestRoot);
    keysDir = validateIsolatedPath(
      activeKeysDir,
      isolatedTestRoot,
      'signing-keys',
      'directory',
      { mustExist: true }
    ).targetPath;
  }

  let directoryStat;
  try {
    directoryStat = fs.lstatSync(keysDir);
  } catch (error) {
    if (error.code === 'ENOENT') throw new Error('Signing key directory is not already available');
    throw error;
  }
  if (directoryStat.isSymbolicLink() || !directoryStat.isDirectory()) {
    throw new Error('Signing key directory is unsafe');
  }

  const keyPath = path.join(keysDir, `${role.toLowerCase()}-public.pem`);
  let keyStat;
  try {
    keyStat = fs.lstatSync(keyPath);
  } catch (error) {
    if (error.code === 'ENOENT') throw new Error('Required signer public key is not already available');
    throw error;
  }
  if (keyStat.isSymbolicLink() || !keyStat.isFile()) {
    throw new Error('Signer public key is unsafe');
  }

  const realDirectory = fs.realpathSync.native ? fs.realpathSync.native(keysDir) : fs.realpathSync(keysDir);
  const realKey = fs.realpathSync.native ? fs.realpathSync.native(keyPath) : fs.realpathSync(keyPath);
  if (path.dirname(realKey) !== realDirectory) {
    throw new Error('Signer public key resolves outside its configured directory');
  }
  return fs.readFileSync(keyPath, 'utf8');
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
  console.log('\n📁 Keys stored in:', getKeysDirectory());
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
  loadPublicKeyReadOnly,
  generateAllKeys,
  configureKeysDirectoryForTests,
  get keysDir() { return activeKeysDir; },
  getKeysDirectory
};
