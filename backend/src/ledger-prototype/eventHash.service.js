/**
 * Salted SHA-256 Hash Service for Ledger Prototype
 *
 * Generates and verifies salted SHA-256 hashes for financial events.
 * Uses Node.js built-in crypto module with cryptographically secure random salts.
 *
 * Security Properties:
 * - Each event gets a unique 32-byte (256-bit) random salt
 * - Salt is generated using crypto.randomBytes (CSPRNG)
 * - Salt is never reused across events
 * - Salt is stored only in the private local database
 * - Hash is computed as SHA-256(salt || canonical_event) where || denotes concatenation
 * - Timing-safe comparison for verification
 */

const crypto = require('crypto');

const SALT_LENGTH = 32; // 256 bits
const HASH_ALGORITHM = 'sha256';
const HASH_ENCODING = 'hex';

/**
 * Generates a cryptographically secure random salt
 * @returns {Buffer} 32-byte random salt
 */
function generateSalt() {
  return crypto.randomBytes(SALT_LENGTH);
}

/**
 * Combines salt and canonical event data for hashing
 * Uses unambiguous encoding: salt (32 bytes) || length (4 bytes, big-endian) || canonical_event (UTF-8)
 * This prevents ambiguity if the canonical event starts with bytes that could be confused with salt
 *
 * @param {Buffer} salt - 32-byte salt
 * @param {string} canonicalEvent - Canonical event JSON string
 * @returns {Buffer} Combined data for hashing
 */
function combineSaltAndEvent(salt, canonicalEvent) {
  const eventBuffer = Buffer.from(canonicalEvent, 'utf8');
  const lengthBuffer = Buffer.alloc(4);
  lengthBuffer.writeUInt32BE(eventBuffer.length, 0);

  // Combine: salt (32 bytes) || length (4 bytes) || event (variable)
  return Buffer.concat([salt, lengthBuffer, eventBuffer]);
}

/**
 * Generates a salted SHA-256 hash for a canonical event
 * @param {string} canonicalEvent - Canonical event JSON string
 * @returns {Object} Object containing salt (Buffer) and hash (hex string)
 */
function generateEventHash(canonicalEvent) {
  const salt = generateSalt();
  const combined = combineSaltAndEvent(salt, canonicalEvent);

  const hash = crypto.createHash(HASH_ALGORITHM);
  hash.update(combined);
  const hashHex = hash.digest(HASH_ENCODING);

  return {
    salt,
    hash: hashHex
  };
}

/**
 * Verifies a hash by recomputing it from the canonical event and salt
 * Uses timing-safe comparison to prevent timing attacks
 *
 * @param {string} canonicalEvent - Canonical event JSON string
 * @param {Buffer} salt - Original salt used for hashing
 * @param {string} expectedHash - Expected hash in hex format
 * @returns {boolean} True if hash matches, false otherwise
 */
function verifyEventHash(canonicalEvent, salt, expectedHash) {
  if (typeof canonicalEvent !== 'string' || !Buffer.isBuffer(salt) || salt.length !== SALT_LENGTH ||
      typeof expectedHash !== 'string' || !/^[0-9a-f]{64}$/.test(expectedHash)) {
    return false;
  }
  const combined = combineSaltAndEvent(salt, canonicalEvent);

  const hash = crypto.createHash(HASH_ALGORITHM);
  hash.update(combined);
  const computedHash = hash.digest(HASH_ENCODING);

  // Use timing-safe comparison
  const computedBytes = Buffer.from(computedHash, HASH_ENCODING);
  const expectedBytes = Buffer.from(expectedHash, HASH_ENCODING);
  return computedBytes.length === 32 && expectedBytes.length === 32 &&
    crypto.timingSafeEqual(computedBytes, expectedBytes);
}

/**
 * Converts salt buffer to hex string for storage
 * @param {Buffer} salt - Salt buffer
 * @returns {string} Salt as hex string
 */
function saltToHex(salt) {
  return salt.toString(HASH_ENCODING);
}

/**
 * Converts hex string back to salt buffer
 * @param {string} hex - Salt as hex string
 * @returns {Buffer} Salt buffer
 */
function hexToSalt(hex) {
  return Buffer.from(hex, HASH_ENCODING);
}

module.exports = {
  generateSalt,
  generateEventHash,
  verifyEventHash,
  saltToHex,
  hexToSalt,
  combineSaltAndEvent,
  SALT_LENGTH,
  HASH_ALGORITHM,
  HASH_ENCODING
};
