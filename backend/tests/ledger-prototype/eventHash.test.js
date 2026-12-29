/**
 * Jest Tests for Ledger Prototype Event Hashing
 *
 * Tests cover:
 * 1. Three simulated events can be stored
 * 2. Every event receives a salt
 * 3. Salts are unique across events
 * 4. SHA-256 hashes are generated correctly
 * 5. Recomputing the hash from stored data and salt produces the same result
 * 6. Changing event data causes a hash mismatch
 * 7. Changing the salt causes a hash mismatch
 * 8. Duplicate event IDs are rejected or handled idempotently
 * 9. Invalid event records are rejected
 * 10. No salt is included in the public event representation
 */

const { initializeDatabase, closeDatabase, getDatabase } = require('../../src/ledger-prototype/database');
const { insertEvent, getEventById, getAllEvents, getEventVerificationData, getEventCount, clearAllEvents } = require('../../src/ledger-prototype/eventRepository');
const { canonicalizeEvent } = require('../../src/ledger-prototype/eventCanonicalizer');
const { generateEventHash, verifyEventHash, saltToHex, hexToSalt, SALT_LENGTH, HASH_ENCODING } = require('../../src/ledger-prototype/eventHash.service');
const { SIMULATED_EVENTS } = require('../../src/ledger-prototype/seedEvents');
const { createIsolatedDatabases } = require('./isolatedDatabases');
let isolatedDatabases;

// Initialize database before all tests
beforeAll(() => {
  isolatedDatabases = createIsolatedDatabases();
  initializeDatabase();
});

// Close database after all tests
afterAll(() => {
  if (isolatedDatabases) isolatedDatabases.closeAndRemove();
});

// Clear events before each test for isolation
beforeEach(() => {
  clearAllEvents();
});

describe('Ledger Prototype - Event Hashing', () => {

  describe('Event Canonicalization', () => {
    test('canonicalizes event with deterministic property ordering', () => {
      const event = SIMULATED_EVENTS[0];
      const canonical = canonicalizeEvent(event);

      // Parse back and verify all fields present
      const parsed = JSON.parse(canonical);
      expect(parsed.eventId).toBe('EVT-SIM-001');
      expect(parsed.amount).toBe('50000.00');
      expect(parsed.currency).toBe('INR');
      expect(parsed.simulated).toBe(true);

      // Verify deterministic - same event produces same canonical string
      const canonical2 = canonicalizeEvent(event);
      expect(canonical).toBe(canonical2);
    });

    test('rejects event with unsupported fields', () => {
      const event = { ...SIMULATED_EVENTS[0], unsupportedField: 'test' };
      expect(() => canonicalizeEvent(event)).toThrow('Unsupported field');
    });

    test('rejects event with missing required fields', () => {
      const event = { ...SIMULATED_EVENTS[0] };
      delete event.eventId;
      expect(() => canonicalizeEvent(event)).toThrow('Missing required field');
    });

    test('rejects event with null/undefined fields', () => {
      const event = { ...SIMULATED_EVENTS[0], amount: null };
      expect(() => canonicalizeEvent(event)).toThrow('cannot be null or undefined');
    });

    test('rejects invalid event type', () => {
      const event = { ...SIMULATED_EVENTS[0], eventType: 'INVALID_TYPE' };
      expect(() => canonicalizeEvent(event)).toThrow('Invalid eventType');
    });

    test('rejects invalid amount format', () => {
      const event = { ...SIMULATED_EVENTS[0], amount: '50000' }; // Missing decimal places
      expect(() => canonicalizeEvent(event)).toThrow('Invalid amount format');
    });

    test('normalizes timestamps to ISO 8601 UTC', () => {
      const event = { ...SIMULATED_EVENTS[0], occurredAt: '2026-12-19T10:00:00Z' };
      const canonical = canonicalizeEvent(event);
      const parsed = JSON.parse(canonical);
      expect(parsed.occurredAt).toBe('2026-12-19T10:00:00.000Z');
    });

    test('canonicalizes a meal event without contribution-only fields', () => {
      const event = {
        eventId: 'MEAL-EVT-opaque',
        organisationRef: 'org-test',
        sequenceNumber: 12,
        eventType: 'MEAL_DISTRIBUTION_VERIFIED',
        sourceRecordReference: 'MEAL-EVT-opaque',
        occurredAt: '2026-12-19T10:00:00Z',
        simulated: true,
        mealCount: 28
      };
      const parsed = JSON.parse(canonicalizeEvent(event));
      expect(parsed).toMatchObject({ eventType: 'MEAL_DISTRIBUTION_VERIFIED', mealCount: 28, simulated: true });
      expect(parsed).not.toHaveProperty('amount');
      expect(parsed).not.toHaveProperty('currency');
    });

    test.each(['workerId', 'personalDetails', 'photoAsset', 'evidenceUrl', 'jobId', 'qrCode', 'notes', 'location'])(
      'rejects private meal field %s',
      (field) => {
        const event = {
          eventId: 'MEAL-EVT-opaque',
          organisationRef: 'org-test',
          sequenceNumber: 12,
          eventType: 'MEAL_DISTRIBUTION_VERIFIED',
          sourceRecordReference: 'MEAL-EVT-opaque',
          occurredAt: '2026-12-19T10:00:00Z',
          simulated: true,
          mealCount: 28,
          [field]: 'must-not-be-canonicalized'
        };
        expect(() => canonicalizeEvent(event)).toThrow('Unsupported field');
      }
    );
  });

  describe('Salt Generation', () => {
    test('generates 32-byte salt', () => {
      const { salt } = generateEventHash(canonicalizeEvent(SIMULATED_EVENTS[0]));
      expect(salt).toBeInstanceOf(Buffer);
      expect(salt.length).toBe(SALT_LENGTH);
    });

    test('generates unique salts for each event', () => {
      const canonical = canonicalizeEvent(SIMULATED_EVENTS[0]);
      const { salt: salt1 } = generateEventHash(canonical);
      const { salt: salt2 } = generateEventHash(canonical);
      const { salt: salt3 } = generateEventHash(canonical);

      expect(salt1.equals(salt2)).toBe(false);
      expect(salt2.equals(salt3)).toBe(false);
      expect(salt1.equals(salt3)).toBe(false);
    });

    test('salts are unique across different events', () => {
      const { salt: salt1 } = generateEventHash(canonicalizeEvent(SIMULATED_EVENTS[0]));
      const { salt: salt2 } = generateEventHash(canonicalizeEvent(SIMULATED_EVENTS[1]));
      const { salt: salt3 } = generateEventHash(canonicalizeEvent(SIMULATED_EVENTS[2]));

      expect(salt1.equals(salt2)).toBe(false);
      expect(salt2.equals(salt3)).toBe(false);
      expect(salt1.equals(salt3)).toBe(false);
    });
  });

  describe('Hash Generation', () => {
    test('generates 64-character hex SHA-256 hash', () => {
      const canonical = canonicalizeEvent(SIMULATED_EVENTS[0]);
      const { hash } = generateEventHash(canonical);

      expect(typeof hash).toBe('string');
      expect(hash.length).toBe(64);
      expect(hash).toMatch(/^[0-9a-f]{64}$/);
    });

    test('same canonical event with same salt produces same hash', () => {
      const canonical = canonicalizeEvent(SIMULATED_EVENTS[0]);
      const salt = require('crypto').randomBytes(32);

      const combined1 = require('../../src/ledger-prototype/eventHash.service').combineSaltAndEvent(salt, canonical);
      const hash1 = require('crypto').createHash('sha256').update(combined1).digest('hex');

      const combined2 = require('../../src/ledger-prototype/eventHash.service').combineSaltAndEvent(salt, canonical);
      const hash2 = require('crypto').createHash('sha256').update(combined2).digest('hex');

      expect(hash1).toBe(hash2);
    });

    test('different events produce different hashes', () => {
      const { hash: hash1 } = generateEventHash(canonicalizeEvent(SIMULATED_EVENTS[0]));
      const { hash: hash2 } = generateEventHash(canonicalizeEvent(SIMULATED_EVENTS[1]));
      const { hash: hash3 } = generateEventHash(canonicalizeEvent(SIMULATED_EVENTS[2]));

      expect(hash1).not.toBe(hash2);
      expect(hash2).not.toBe(hash3);
      expect(hash1).not.toBe(hash3);
    });
  });

  describe('Hash Verification', () => {
    test('verification passes for correct event and salt', () => {
      const canonical = canonicalizeEvent(SIMULATED_EVENTS[0]);
      const { salt, hash } = generateEventHash(canonical);

      const isValid = verifyEventHash(canonical, salt, hash);
      expect(isValid).toBe(true);
    });

    test('verification fails when event data is changed', () => {
      const canonical = canonicalizeEvent(SIMULATED_EVENTS[0]);
      const { salt, hash } = generateEventHash(canonical);

      // Modify the canonical event (change amount)
      const modifiedCanonical = canonical.replace('50000.00', '60000.00');
      const isValid = verifyEventHash(modifiedCanonical, salt, hash);
      expect(isValid).toBe(false);
    });

    test('verification fails when salt is changed', () => {
      const canonical = canonicalizeEvent(SIMULATED_EVENTS[0]);
      const { salt, hash } = generateEventHash(canonical);

      // Use a different salt
      const differentSalt = require('crypto').randomBytes(32);
      const isValid = verifyEventHash(canonical, differentSalt, hash);
      expect(isValid).toBe(false);
    });

    test('verification fails when hash is changed', () => {
      const canonical = canonicalizeEvent(SIMULATED_EVENTS[0]);
      const { salt } = generateEventHash(canonical);

      // Use a fake hash
      const fakeHash = '0'.repeat(64);
      const isValid = verifyEventHash(canonical, salt, fakeHash);
      expect(isValid).toBe(false);
    });

    test('timing-safe comparison works correctly', () => {
      const canonical = canonicalizeEvent(SIMULATED_EVENTS[0]);
      const { salt, hash } = generateEventHash(canonical);

      // Should not throw and should return true
      expect(() => verifyEventHash(canonical, salt, hash)).not.toThrow();
      expect(verifyEventHash(canonical, salt, hash)).toBe(true);
    });
  });

  describe('Event Repository', () => {
    test('stores three simulated events', () => {
      for (const event of SIMULATED_EVENTS) {
        const result = insertEvent(event);
        expect(result.created).toBe(true);
        expect(result.hash).toBeDefined();
        expect(result.hash.length).toBe(64);
      }

      expect(getEventCount()).toBe(3);
    });

    test('every event receives a unique salt', () => {
      for (const event of SIMULATED_EVENTS) {
        insertEvent(event);
      }

      const events = getAllEvents();
      const verificationData = events.map(e => getEventVerificationData(e.eventId));
      const salts = verificationData.map(d => d.salt.toString('hex'));

      // All salts should be unique
      const uniqueSalts = new Set(salts);
      expect(uniqueSalts.size).toBe(3);
    });

    test('stored hash can be verified', () => {
      insertEvent(SIMULATED_EVENTS[0]);

      const verificationData = getEventVerificationData('EVT-SIM-001');
      const isValid = verifyEventHash(
        verificationData.canonicalEvent,
        verificationData.salt,
        verificationData.hash
      );
      expect(isValid).toBe(true);
    });

    test('retrieved event does not include salt or hash', () => {
      insertEvent(SIMULATED_EVENTS[0]);

      const event = getEventById('EVT-SIM-001');
      expect(event).toBeDefined();
      expect(event.salt).toBeUndefined();
      expect(event.hash).toBeUndefined();
      expect(event.eventId).toBe('EVT-SIM-001');
      expect(event.amount).toBe('50000.00');
    });

    test('duplicate event IDs are handled idempotently', () => {
      // First insert
      const result1 = insertEvent(SIMULATED_EVENTS[0]);
      expect(result1.created).toBe(true);

      // Second insert with same eventId
      const result2 = insertEvent(SIMULATED_EVENTS[0]);
      expect(result2.created).toBe(false);
      expect(result2.message).toContain('already exists');

      // Count should still be 1
      expect(getEventCount()).toBe(1);
    });

    test('invalid event records are rejected', () => {
      const invalidEvent = { ...SIMULATED_EVENTS[0], amount: 'invalid' };
      expect(() => insertEvent(invalidEvent)).toThrow('Invalid amount format');
    });

    test('getAllEvents returns all stored events in order', () => {
      // Insert in reverse order to test ordering
      insertEvent(SIMULATED_EVENTS[2]);
      insertEvent(SIMULATED_EVENTS[0]);
      insertEvent(SIMULATED_EVENTS[1]);

      const events = getAllEvents();
      expect(events.length).toBe(3);
      // Should be ordered by sequenceNumber
      expect(events[0].sequenceNumber).toBe(1);
      expect(events[1].sequenceNumber).toBe(2);
      expect(events[2].sequenceNumber).toBe(3);
    });
  });

  describe('Integration - Full Seed and Verify', () => {
    test('can seed and verify all three events', () => {
      // Seed all events
      for (const event of SIMULATED_EVENTS) {
        insertEvent(event);
      }

      expect(getEventCount()).toBe(3);

      // Verify all
      const allEvents = getAllEvents();
      for (const event of allEvents) {
        const verificationData = getEventVerificationData(event.eventId);
        const isValid = verifyEventHash(
          verificationData.canonicalEvent,
          verificationData.salt,
          verificationData.hash
        );
        expect(isValid).toBe(true);
      }
    });

    test('no salt is included in public event representation', () => {
      for (const event of SIMULATED_EVENTS) {
        insertEvent(event);
      }

      const allEvents = getAllEvents();
      for (const event of allEvents) {
        const eventKeys = Object.keys(event);
        expect(eventKeys).not.toContain('salt');
        expect(eventKeys).not.toContain('hash');
        expect(eventKeys).not.toContain('event_hash');
      }
    });
  });
});
