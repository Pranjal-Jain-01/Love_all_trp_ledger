const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const database = require('../../src/ledger-prototype/database');
const blocks = require('../../src/ledger-prototype/block.service');
const keyStore = require('../../src/ledger-prototype/generateKeys');
const { clearAllEvents } = require('../../src/ledger-prototype/eventRepository');
const { clearAllBlocks } = blocks;
const { resetBlockSignatures } = require('../../src/ledger-prototype/signature.service');
const { clearAllMealRecords } = require('../../src/ledger-prototype/seedMealRecords');
const {
  TEST_DIRECTORY_PREFIX,
  TEST_MARKER_FILENAME,
  TEST_MARKER_CONTENT,
  validateTestMarker,
  validateIsolatedPath,
  validateIsolatedSqlitePath
} = require('../../src/ledger-prototype/isolatedTestPaths');
const { createIsolatedDatabases } = require('./isolatedDatabases');

const DEFAULT_EVENT_PATH = database.dbPath;
const DEFAULT_PRIVATE_LEDGER_PATH = blocks.privateLedgerPath;
const DEFAULT_KEYS_PATH = keyStore.keysDir;

function makeRoot(markerContent = TEST_MARKER_CONTENT) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), TEST_DIRECTORY_PREFIX));
  if (markerContent !== null) fs.writeFileSync(path.join(root, TEST_MARKER_FILENAME), markerContent, { flag: 'wx' });
  return root;
}

function removeRoot(root) {
  if (fs.existsSync(root)) fs.rmSync(root, { recursive: true, force: false });
}

function symlinkAvailable(kind) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), `${TEST_DIRECTORY_PREFIX}symlink-probe-`));
  const target = path.join(root, kind === 'directory' ? 'target-directory' : 'target-file');
  const linkPath = path.join(root, 'link');
  try {
    if (kind === 'directory') fs.mkdirSync(target);
    else fs.writeFileSync(target, 'probe', { flag: 'wx' });
    fs.symlinkSync(target, linkPath, kind === 'directory' && process.platform === 'win32' ? 'junction' : kind);
    return true;
  } catch (error) {
    if (['EACCES', 'EPERM', 'ENOSYS', 'ENOTSUP', 'UNKNOWN'].includes(error.code)) return false;
    throw error;
  } finally {
    removeRoot(root);
  }
}

const fileSymlinkTest = symlinkAvailable('file') ? test : test.skip;
const directorySymlinkTest = symlinkAvailable('directory') ? test : test.skip;

describe('Ledger prototype database isolation', () => {
  test('reset guards fail closed before isolated paths are configured', () => {
    expect(() => database.assertSafeToResetDatabase()).toThrow(/Refusing to reset/);
    expect(() => blocks.assertSafeToResetDatabase()).toThrow(/Refusing to reset/);
    expect(() => clearAllEvents()).toThrow(/Refusing to reset/);
    expect(() => clearAllBlocks()).toThrow(/Refusing to reset/);
    expect(() => resetBlockSignatures(1)).toThrow(/Refusing to reset/);
  });

  test('rejects missing and malformed database and key configuration arguments', () => {
    expect(() => database.configureDatabasePathForTests()).toThrow(/Missing or malformed/);
    expect(() => blocks.configurePrivateLedgerPathForTests()).toThrow(/Missing or malformed/);
    expect(() => keyStore.configureKeysDirectoryForTests()).toThrow(/Missing or malformed/);
    expect(() => database.configureDatabasePathForTests('', '')).toThrow(/Missing or malformed/);
    expect(() => blocks.configurePrivateLedgerPathForTests('relative.sqlite', '')).toThrow(/must be absolute/);
    expect(() => keyStore.configureKeysDirectoryForTests(path.resolve('signing-keys'), '\0')).toThrow(/Invalid isolated test directory/);
  });

  test('requires the exact marker and rejects missing or incorrect marker contents', () => {
    const missingMarkerRoot = makeRoot(null);
    const incorrectMarkerRoot = makeRoot('not the expected marker\n');
    try {
      expect(() => validateTestMarker(missingMarkerRoot)).toThrow(/Missing or unsafe/);
      expect(() => validateTestMarker(incorrectMarkerRoot)).toThrow(/Incorrect isolated test marker/);
    } finally {
      removeRoot(missingMarkerRoot);
      removeRoot(incorrectMarkerRoot);
    }
  });

  fileSymlinkTest('rejects a marker that is a symlink', () => {
    const root = makeRoot(null);
    const externalMarker = path.join(os.tmpdir(), `loveall-external-marker-${crypto.randomUUID()}`);
    try {
      fs.writeFileSync(externalMarker, TEST_MARKER_CONTENT, { flag: 'wx' });
      const linkPath = path.join(root, TEST_MARKER_FILENAME);
      fs.symlinkSync(externalMarker, linkPath, 'file');
      expect(() => validateTestMarker(root)).toThrow(/Missing or unsafe/);
    } finally {
      removeRoot(root);
      if (fs.existsSync(externalMarker)) fs.rmSync(externalMarker, { force: false });
    }
  });

  fileSymlinkTest('rejects a symlinked database target without opening it', () => {
    const root = makeRoot();
    let outsideRoot;
    let outsideTarget;
    const databaseLink = path.join(root, 'ledger-prototype.sqlite');
    try {
      outsideRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'loveall-outside-'));
      outsideTarget = path.join(outsideRoot, 'sentinel.sqlite');
      fs.writeFileSync(outsideTarget, 'not a database', { flag: 'wx' });
      fs.symlinkSync(outsideTarget, databaseLink, 'file');
      expect(() => validateIsolatedPath(databaseLink, root, 'ledger-prototype.sqlite', 'file')).toThrow(/Symlinked/);
    } finally {
      removeRoot(root);
      if (outsideRoot) removeRoot(outsideRoot);
    }
  });

  fileSymlinkTest('rejects a symlinked SQLite WAL sidecar without opening it', () => {
    const root = makeRoot();
    let outsideRoot;
    let outsideTarget;
    const databasePath = path.join(root, 'ledger-prototype.sqlite');
    try {
      outsideRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'loveall-outside-'));
      outsideTarget = path.join(outsideRoot, 'sentinel-wal');
      fs.writeFileSync(outsideTarget, 'not a database sidecar', { flag: 'wx' });
      fs.symlinkSync(outsideTarget, `${databasePath}-wal`, 'file');
      expect(() => validateIsolatedSqlitePath(databasePath, root, 'ledger-prototype.sqlite')).toThrow(/Symlinked or non-file SQLite sidecars/);
    } finally {
      removeRoot(root);
      if (outsideRoot) removeRoot(outsideRoot);
    }
  });

  directorySymlinkTest('rejects a symlinked signing-key directory', () => {
    const root = makeRoot();
    let outsideRoot;
    try {
      outsideRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'loveall-outside-'));
      const keyDirectoryLink = path.join(root, 'signing-keys');
      fs.symlinkSync(outsideRoot, keyDirectoryLink, process.platform === 'win32' ? 'junction' : 'directory');
      expect(() => keyStore.configureKeysDirectoryForTests(keyDirectoryLink, root)).toThrow(/Symlinked/);
    } finally {
      removeRoot(root);
      if (outsideRoot) removeRoot(outsideRoot);
    }
  });

  fileSymlinkTest('does not follow a symlinked test signing-key file', () => {
    const isolated = createIsolatedDatabases();
    let outsideRoot;
    try {
      const keyDirectory = path.join(isolated.root, 'signing-keys');
      fs.mkdirSync(keyDirectory);
      outsideRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'loveall-outside-'));
      const outsideKey = path.join(outsideRoot, 'foundation-private.pem');
      fs.writeFileSync(outsideKey, 'synthetic key placeholder', { flag: 'wx' });
      const privateKeyLink = path.join(keyDirectory, 'foundation-private.pem');
      fs.symlinkSync(outsideKey, privateKeyLink, 'file');
      expect(() => keyStore.loadKeyPair('FOUNDATION')).toThrow(/Symlinked or non-file test signing keys/);
    } finally {
      isolated.closeAndRemove();
      if (outsideRoot) removeRoot(outsideRoot);
    }
  });

  directorySymlinkTest('rejects a symlinked test directory that redirects outside the temp root', () => {
    const outsideRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'loveall-outside-'));
    const linkPath = path.join(os.tmpdir(), `${TEST_DIRECTORY_PREFIX}redirect-${crypto.randomUUID()}`);
    try {
      fs.symlinkSync(outsideRoot, linkPath, process.platform === 'win32' ? 'junction' : 'directory');
      expect(() => validateTestMarker(linkPath)).toThrow(/non-symlink directory/);
    } finally {
      if (fs.existsSync(linkPath)) fs.rmSync(linkPath, { recursive: true, force: false });
      removeRoot(outsideRoot);
    }
  });

  test('rejects the application database path and targets outside the approved test directory', () => {
    const root = makeRoot();
    try {
      expect(() => database.configureDatabasePathForTests(DEFAULT_EVENT_PATH, root)).toThrow(/expected direct child/);
      expect(() => blocks.configurePrivateLedgerPathForTests(path.join(root, '..', 'private-ledger.sqlite'), root)).toThrow(/expected direct child/);
      expect(() => keyStore.configureKeysDirectoryForTests(path.join(root, '..', 'signing-keys'), root)).toThrow(/expected direct child/);
    } finally {
      removeRoot(root);
    }
  });

  test('keeps all normal application paths unchanged', () => {
    const dataDirectory = path.resolve(__dirname, '..', '..', 'data');
    expect(DEFAULT_EVENT_PATH).toBe(path.join(dataDirectory, 'ledger-prototype.sqlite'));
    expect(DEFAULT_PRIVATE_LEDGER_PATH).toBe(path.join(dataDirectory, 'private-ledger.sqlite'));
    expect(DEFAULT_KEYS_PATH).toBe(path.join(dataDirectory, 'signing-keys'));
  });

  test('uses independent temporary files and removes the directory after closing both connections', () => {
    const isolated = createIsolatedDatabases();
    try {
      expect(path.dirname(isolated.eventPath)).toBe(isolated.root);
      expect(path.dirname(isolated.privateLedgerPath)).toBe(isolated.root);
      expect(isolated.eventPath).not.toBe(isolated.privateLedgerPath);
      expect(database.getDatabasePath()).toBe(isolated.eventPath);
      expect(blocks.getPrivateLedgerPath()).toBe(isolated.privateLedgerPath);

      database.initializeDatabase();
      blocks.initializePrivateLedger();
      isolated.closeAndRemove();
      expect(fs.existsSync(isolated.root)).toBe(false);
      expect(() => isolated.closeAndRemove()).not.toThrow();
    } finally {
      isolated.closeAndRemove();
    }
  });

  test('closes and removes its new directory when configuration fails after creation', () => {
    let createdRoot;
    const originalMkdtemp = fs.mkdtempSync;
    const mkdtempSpy = jest.spyOn(fs, 'mkdtempSync').mockImplementation((prefix, options) => {
      createdRoot = originalMkdtemp(prefix, options);
      return createdRoot;
    });
    const setupError = new Error('injected key path setup failure');
    const keyConfigSpy = jest.spyOn(keyStore, 'configureKeysDirectoryForTests').mockImplementation(() => {
      throw setupError;
    });
    const eventCloseSpy = jest.spyOn(database, 'closeDatabase');
    const ledgerCloseSpy = jest.spyOn(blocks, 'closePrivateLedger');
    try {
      expect(() => createIsolatedDatabases()).toThrow(setupError);
      expect(eventCloseSpy).toHaveBeenCalled();
      expect(ledgerCloseSpy).toHaveBeenCalled();
      expect(fs.existsSync(createdRoot)).toBe(false);
    } finally {
      mkdtempSpy.mockRestore();
      keyConfigSpy.mockRestore();
      eventCloseSpy.mockRestore();
      ledgerCloseSpy.mockRestore();
      if (createdRoot) removeRoot(createdRoot);
    }
  });

  test('temporary cleanup still runs when a reset operation throws', () => {
    const isolated = createIsolatedDatabases();
    expect(() => {
      try {
        clearAllMealRecords();
      } finally {
        isolated.closeAndRemove();
      }
    }).toThrow(/no such table: meal_records/i);
    expect(fs.existsSync(isolated.root)).toBe(false);
  });
});
