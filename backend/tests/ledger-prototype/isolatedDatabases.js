const fs = require('fs');
const os = require('os');
const path = require('path');

const database = require('../../src/ledger-prototype/database');
const blocks = require('../../src/ledger-prototype/block.service');
const keyStore = require('../../src/ledger-prototype/generateKeys');
const {
  TEST_DIRECTORY_PREFIX,
  TEST_MARKER_FILENAME,
  TEST_MARKER_CONTENT,
  validateOwnedTempDirectory
} = require('../../src/ledger-prototype/isolatedTestPaths');

function closeConnections() {
  const errors = [];
  for (const close of [database.closeDatabase, blocks.closePrivateLedger]) {
    try {
      close();
    } catch (error) {
      errors.push(error);
    }
  }
  return errors;
}

function removeOwnedDirectory(root, identity) {
  validateOwnedTempDirectory(root);
  if (!identity) throw new Error('Cannot prove ownership of temporary directory for cleanup');
  const current = fs.lstatSync(root);
  if (current.isSymbolicLink() || !current.isDirectory() ||
      current.dev !== identity.dev || current.ino !== identity.ino ||
      current.birthtimeMs !== identity.birthtimeMs) {
    throw new Error('Temporary directory identity changed; refusing cleanup');
  }
  fs.rmSync(root, { recursive: true, force: false });
}

function throwSetupError(setupError, cleanupErrors) {
  if (cleanupErrors.length && setupError && typeof setupError === 'object') {
    setupError.cleanupErrors = cleanupErrors;
  }
  if (cleanupErrors.length && (!setupError || typeof setupError !== 'object')) {
    const wrappedError = new Error(`Isolated database setup failed: ${String(setupError)}`);
    wrappedError.cause = setupError;
    wrappedError.cleanupErrors = cleanupErrors;
    throw wrappedError;
  }
  throw setupError;
}

function createIsolatedDatabases() {
  let root;
  let rootCreated = false;
  let rootIdentity;
  try {
    root = fs.mkdtempSync(path.join(os.tmpdir(), TEST_DIRECTORY_PREFIX));
    rootCreated = true;
    root = fs.realpathSync.native ? fs.realpathSync.native(root) : fs.realpathSync(root);
    rootIdentity = fs.lstatSync(root);
    if (rootIdentity.isSymbolicLink() || !rootIdentity.isDirectory()) {
      throw new Error('Temporary directory creation returned an unsafe path');
    }
    fs.writeFileSync(path.join(root, TEST_MARKER_FILENAME), TEST_MARKER_CONTENT, { flag: 'wx' });

    const eventPath = path.join(root, 'ledger-prototype.sqlite');
    const privateLedgerPath = path.join(root, 'private-ledger.sqlite');
    database.configureDatabasePathForTests(eventPath, root);
    blocks.configurePrivateLedgerPathForTests(privateLedgerPath, root);
    keyStore.configureKeysDirectoryForTests(path.join(root, 'signing-keys'), root);

    let closed = false;
    return {
      root,
      eventPath,
      privateLedgerPath,
      closeAndRemove() {
        if (closed) return;
        const closeErrors = closeConnections();
        if (closeErrors.length) {
          const error = closeErrors[0];
          if (closeErrors.length > 1) error.cleanupErrors = closeErrors.slice(1);
          throw error;
        }
        removeOwnedDirectory(root, rootIdentity);
        closed = true;
      }
    };
  } catch (setupError) {
    const cleanupErrors = closeConnections();
    if (rootCreated) {
      try {
        removeOwnedDirectory(root, rootIdentity);
      } catch (cleanupError) {
        cleanupErrors.push(cleanupError);
      }
    }
    throwSetupError(setupError, cleanupErrors);
  }
}

module.exports = { createIsolatedDatabases };
