/**
 * SQLite Database Module for Ledger Prototype
 *
 * The application default remains backend/data/ledger-prototype.sqlite.
 * Tests may explicitly configure a guarded database inside a unique temp dir.
 */

const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
const { validateTestMarker, validateIsolatedSqlitePath } = require('./isolatedTestPaths');

const dataDir = path.join(__dirname, '..', '..', 'data');
const defaultDbPath = path.join(dataDir, 'ledger-prototype.sqlite');
let activeDbPath = defaultDbPath;
let isolatedTestRoot = null;
let db = null;

function validateTestDatabasePath(candidatePath, rootPath, expectedFilename) {
  const checked = validateIsolatedSqlitePath(candidatePath, rootPath, expectedFilename);
  validateTestMarker(rootPath);
  return { resolvedPath: checked.targetPath, resolvedRoot: checked.rootPath };
}

function configureDatabasePathForTests(candidatePath, rootPath) {
  if (db) throw new Error('Cannot change the event database path after opening the connection');
  const validated = validateTestDatabasePath(candidatePath, rootPath, 'ledger-prototype.sqlite');
  validateIsolatedSqlitePath(candidatePath, rootPath, 'ledger-prototype.sqlite', { mustNotExist: true });
  activeDbPath = validated.resolvedPath;
  isolatedTestRoot = validated.resolvedRoot;
  return activeDbPath;
}

function assertSafeToReset() {
  if (!isolatedTestRoot || activeDbPath === defaultDbPath) {
    throw new Error('Refusing to reset the default event database; an isolated test database is required');
  }
  validateTestDatabasePath(activeDbPath, isolatedTestRoot, 'ledger-prototype.sqlite');
}

function initializeDatabase() {
  if (!db) {
    if (activeDbPath !== defaultDbPath) {
      validateTestDatabasePath(activeDbPath, isolatedTestRoot, 'ledger-prototype.sqlite');
    } else if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    db = new Database(activeDbPath);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_id TEXT NOT NULL UNIQUE,
      canonical_event TEXT NOT NULL,
      salt TEXT NOT NULL,
      event_hash TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS idx_events_event_id ON events(event_id);
    CREATE INDEX IF NOT EXISTS idx_events_created_at ON events(created_at);
  `);
  console.log('Ledger prototype database initialized at:', activeDbPath);
}

function getDatabase() {
  if (!db) initializeDatabase();
  return db;
}

function closeDatabase() {
  if (db) {
    db.close();
    db = null;
  }
}

module.exports = {
  initializeDatabase,
  getDatabase,
  closeDatabase,
  configureDatabasePathForTests,
  assertSafeToResetDatabase: assertSafeToReset,
  get dbPath() { return activeDbPath; },
  getDatabasePath: () => activeDbPath
};
