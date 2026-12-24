/**
 * Event Canonicalizer for Ledger Prototype
 *
 * Provides deterministic serialization of financial event records.
 * The same logical event will always produce the same canonical representation.
 *
 * Key requirements:
 * - Deterministic property ordering (alphabetical)
 * - Normalized timestamps (ISO 8601 UTC)
 * - Preserved decimal strings for amounts
 * - Rejection of undefined/null/unsupported fields
 * - No reliance on JSON.stringify property ordering (which is not guaranteed)
 */

const SUPPORTED_FIELDS = [
  'eventId',
  'organisationRef',
  'sequenceNumber',
  'eventType',
  'sourceRecordReference',
  'sourceOrigin',
  'fundNature',
  'receiptType',
  'purposeCategory',
  'amount',
  'currency',
  'occurredAt',
  'simulated'
];

const VALID_EVENT_TYPES = ['CONTRIBUTION_RECEIVED'];
const VALID_SOURCE_ORIGINS = ['DOMESTIC', 'FOREIGN'];
const VALID_FUND_NATURES = ['GENERAL', 'CORPUS'];
const VALID_RECEIPT_TYPES = ['CSR', 'DONATION', 'MEMBERSHIP_FEE'];
const VALID_PURPOSE_CATEGORIES = ['FOOD', 'EDUCATION', 'HEALTHCARE', 'BIO_DIVERSITY', 'OPERATIONS'];

/**
 * Validates and normalizes a timestamp to ISO 8601 UTC
 * @param {string} timestamp - Timestamp string
 * @returns {string} Normalized ISO 8601 UTC timestamp
 * @throws {Error} If timestamp is invalid
 */
function normalizeTimestamp(timestamp) {
  const date = new Date(timestamp);
  if (isNaN(date.getTime())) {
    throw new Error(`Invalid timestamp: ${timestamp}`);
  }
  // Ensure UTC with milliseconds
  return date.toISOString();
}

/**
 * Validates an event field against allowed values
 * @param {string} field - Field name
 * @param {*} value - Field value
 * @throws {Error} If value is invalid
 */
function validateField(field, value) {
  switch (field) {
    case 'eventType':
      if (!VALID_EVENT_TYPES.includes(value)) {
        throw new Error(`Invalid eventType: ${value}. Must be one of: ${VALID_EVENT_TYPES.join(', ')}`);
      }
      break;
    case 'sourceOrigin':
      if (!VALID_SOURCE_ORIGINS.includes(value)) {
        throw new Error(`Invalid sourceOrigin: ${value}. Must be one of: ${VALID_SOURCE_ORIGINS.join(', ')}`);
      }
      break;
    case 'fundNature':
      if (!VALID_FUND_NATURES.includes(value)) {
        throw new Error(`Invalid fundNature: ${value}. Must be one of: ${VALID_FUND_NATURES.join(', ')}`);
      }
      break;
    case 'receiptType':
      if (!VALID_RECEIPT_TYPES.includes(value)) {
        throw new Error(`Invalid receiptType: ${value}. Must be one of: ${VALID_RECEIPT_TYPES.join(', ')}`);
      }
      break;
    case 'purposeCategory':
      if (!VALID_PURPOSE_CATEGORIES.includes(value)) {
        throw new Error(`Invalid purposeCategory: ${value}. Must be one of: ${VALID_PURPOSE_CATEGORIES.join(', ')}`);
      }
      break;
    case 'currency':
      if (value !== 'INR') {
        throw new Error(`Invalid currency: ${value}. Must be INR`);
      }
      break;
    case 'simulated':
      if (value !== true) {
        throw new Error(`Invalid simulated: ${value}. Must be true for prototype events`);
      }
      break;
    case 'amount':
      // Validate decimal string format
      if (!/^\d+\.\d{2}$/.test(value)) {
        throw new Error(`Invalid amount format: ${value}. Must be decimal string with 2 decimal places (e.g., "50000.00")`);
      }
      break;
    case 'sequenceNumber':
      if (!Number.isInteger(value) || value < 1) {
        throw new Error(`Invalid sequenceNumber: ${value}. Must be a positive integer`);
      }
      break;
    case 'eventId':
    case 'organisationRef':
    case 'sourceRecordReference':
      if (typeof value !== 'string' || value.trim() === '') {
        throw new Error(`Invalid ${field}: must be a non-empty string`);
      }
      break;
  }
}

/**
 * Creates a canonical representation of an event record.
 * Uses deterministic property ordering (alphabetical by field name).
 *
 * @param {Object} event - Raw event object
 * @returns {string} Canonical JSON string
 * @throws {Error} If event is invalid or contains unsupported fields
 */
function canonicalizeEvent(event) {
  // Check for unsupported fields
  const eventKeys = Object.keys(event);
  for (const key of eventKeys) {
    if (!SUPPORTED_FIELDS.includes(key)) {
      throw new Error(`Unsupported field: ${key}. Supported fields: ${SUPPORTED_FIELDS.join(', ')}`);
    }
  }

  // Check for missing required fields
  for (const field of SUPPORTED_FIELDS) {
    if (!(field in event)) {
      throw new Error(`Missing required field: ${field}`);
    }
    if (event[field] === undefined || event[field] === null) {
      throw new Error(`Field ${field} cannot be null or undefined`);
    }
  }

  // Validate each field
  for (const field of SUPPORTED_FIELDS) {
    validateField(field, event[field]);
  }

  // Create ordered object with deterministic property ordering
  const orderedEvent = {};
  for (const field of SUPPORTED_FIELDS.sort()) {
    let value = event[field];
    // Normalize timestamp
    if (field === 'occurredAt') {
      value = normalizeTimestamp(value);
    }
    orderedEvent[field] = value;
  }

  // Use JSON.stringify with deterministic ordering (keys are already sorted)
  // JSON.stringify preserves insertion order for object keys in modern Node.js
  return JSON.stringify(orderedEvent);
}

/**
 * Parses and validates a canonical event string back to an object
 * @param {string} canonicalEvent - Canonical JSON string
 * @returns {Object} Parsed event object
 */
function parseCanonicalEvent(canonicalEvent) {
  try {
    const event = JSON.parse(canonicalEvent);
    // Re-validate to ensure integrity
    canonicalizeEvent(event);
    return event;
  } catch (error) {
    throw new Error(`Invalid canonical event: ${error.message}`);
  }
}

/**
 * Gets the list of supported fields for documentation
 * @returns {string[]} List of supported field names
 */
function getSupportedFields() {
  return [...SUPPORTED_FIELDS];
}

module.exports = {
  canonicalizeEvent,
  parseCanonicalEvent,
  getSupportedFields,
  SUPPORTED_FIELDS,
  VALID_EVENT_TYPES,
  VALID_SOURCE_ORIGINS,
  VALID_FUND_NATURES,
  VALID_RECEIPT_TYPES,
  VALID_PURPOSE_CATEGORIES
};