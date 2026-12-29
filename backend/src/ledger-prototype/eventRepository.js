/**
 * Event Repository for Ledger Prototype
 *
 * Provides data access layer for simulated financial events in the local SQLite database.
 * Handles insertion, retrieval, and verification data access.
 */

const db = require('./database');
const { assertSafeToResetDatabase } = require('./database');
const { canonicalizeEvent } = require('./eventCanonicalizer');
const { generateEventHash, saltToHex } = require('./eventHash.service');

/**
 * Inserts a simulated event into the database
 * Generates canonical representation, salt, and hash automatically
 *
 * @param {Object} event - Raw event object
 * @returns {Object} Result with eventId, hash, and whether it was newly created
 * @throws {Error} If event is invalid or duplicate eventId exists
 */
function insertEvent(event, databaseHandle = db.getDatabase()) {
  // Canonicalize the event (validates and orders properties)
  const canonicalEvent = canonicalizeEvent(event);

  // Check for duplicate
  const existing = databaseHandle
    .prepare('SELECT event_id, canonical_event, event_hash FROM events WHERE event_id = ?')
    .get(event.eventId);
  if (existing) {
    if (existing.canonical_event !== canonicalEvent) {
      throw new Error(`Event ID ${event.eventId} already exists with different canonical content`);
    }
    return {
      eventId: event.eventId,
      hash: existing.event_hash,
      created: false,
      message: 'Event already exists (idempotent)'
    };
  }

  // Generate salt and hash
  const { salt, hash } = generateEventHash(canonicalEvent);
  const saltHex = saltToHex(salt);

  // Insert into database using parameterized query
  const stmt = databaseHandle.prepare(`
    INSERT INTO events (event_id, canonical_event, salt, event_hash)
    VALUES (?, ?, ?, ?)
  `);

  stmt.run(event.eventId, canonicalEvent, saltHex, hash);

  return {
    eventId: event.eventId,
    hash,
    created: true,
    message: 'Event inserted successfully'
  };
}

/**
 * Retrieves an event by its event ID
 * Returns the canonical event (public representation, no salt/hash)
 *
 * @param {string} eventId - Event ID
 * @returns {Object|null} Canonical event object or null if not found
 */
function getEventById(eventId) {
  const row = db.getDatabase().prepare('SELECT canonical_event FROM events WHERE event_id = ?').get(eventId);
  if (!row) return null;

  return JSON.parse(row.canonical_event);
}

/**
 * Retrieves all simulated events
 * Returns canonical events only (public representation)
 *
 * @returns {Array} Array of canonical event objects
 */
function getAllEvents() {
  const rows = db.getDatabase().prepare('SELECT canonical_event FROM events ORDER BY event_id').all();
  return rows.map(row => JSON.parse(row.canonical_event));
}

/**
 * Retrieves the stored salt and hash for an event (for verification)
 * Internal use only - salts must not be exposed publicly
 *
 * @param {string} eventId - Event ID
 * @returns {Object|null} Object with canonicalEvent, salt (Buffer), and hash, or null if not found
 */
function getEventVerificationData(eventId) {
  const row = db.getDatabase().prepare(
    'SELECT canonical_event, salt, event_hash FROM events WHERE event_id = ?'
  ).get(eventId);

  if (!row) return null;

  return {
    canonicalEvent: row.canonical_event,
    salt: Buffer.from(row.salt, 'hex'),
    hash: row.event_hash
  };
}

/**
 * Checks if an event ID already exists
 *
 * @param {string} eventId - Event ID
 * @returns {boolean} True if event exists
 */
function eventExists(eventId) {
  const row = db.getDatabase().prepare('SELECT 1 FROM events WHERE event_id = ?').get(eventId);
  return !!row;
}

/**
 * Gets the count of stored events
 *
 * @returns {number} Number of events in database
 */
function getEventCount() {
  const row = db.getDatabase().prepare('SELECT COUNT(*) as count FROM events').get();
  return row.count;
}

/**
 * Deletes all events (for testing/reset purposes)
 */
function clearAllEvents() {
  assertSafeToResetDatabase();
  const stmt = db.getDatabase().prepare('DELETE FROM events');
  const result = stmt.run();
  return result.changes;
}

module.exports = {
  insertEvent,
  getEventById,
  getAllEvents,
  getEventVerificationData,
  eventExists,
  getEventCount,
  clearAllEvents
};
