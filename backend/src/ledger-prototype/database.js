/**
 * SQLite Database Module for Ledger Prototype
 *
 * This module provides a separate local SQLite database for the ledger prototype.
 * It is isolated from the main PostgreSQL database used by the application.
 *
 * The database file is stored at: backend/data/ledger-prototype.sqlite
 * This file must be excluded from Git (added to .gitignore).
 */

const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

// Ensure data directory exists
const dataDir = path.join(__dirname, '..', '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'ledger-prototype.sqlite');

// Initialize SQLite database with WAL mode for better concurrency
const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

/**
 * Initialize the database schema
 * Creates the events table with appropriate constraints
 */
function initializeDatabase() {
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

  console.log('✅ Ledger prototype database initialized at:', dbPath);
}

/**
 * Get the database instance
 * @returns {Database} SQLite database instance
 */
function getDatabase() {
  return db;
}

/**
 * Close the database connection
 */
function closeDatabase() {
  db.close();
  console.log('🔒 Ledger prototype database connection closed');
}

module.exports = {
  initializeDatabase,
  getDatabase,
  closeDatabase,
  dbPath
};