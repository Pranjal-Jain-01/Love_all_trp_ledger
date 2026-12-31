/**
 * Canonical serialization for simulated ledger events.
 *
 * Contribution and meal events have separate schemas so meal counts are never
 * represented as financial amounts or other contribution-only fields.
 */

const COMMON_FIELDS = [
  'eventId',
  'organisationRef',
  'sequenceNumber',
  'eventType',
  'sourceRecordReference',
  'occurredAt',
  'simulated'
];

const CONTRIBUTION_FIELDS = [
  ...COMMON_FIELDS,
  'sourceOrigin',
  'fundNature',
  'receiptType',
  'purposeCategory',
  'amount',
  'currency'
];

const MEAL_FIELDS = [...COMMON_FIELDS, 'mealCount'];
const MEAL_PROVENANCE_FIELDS = ['fundingProvenanceReference', 'fundingProvenanceHash'];
const SUPPORTED_FIELDS = [...new Set([...CONTRIBUTION_FIELDS, ...MEAL_FIELDS])];
SUPPORTED_FIELDS.push(...MEAL_PROVENANCE_FIELDS);
const VALID_EVENT_TYPES = ['CONTRIBUTION_RECEIVED', 'MEAL_DISTRIBUTION_VERIFIED'];
const VALID_SOURCE_ORIGINS = ['DOMESTIC', 'FOREIGN'];
const VALID_FUND_NATURES = ['GENERAL', 'CORPUS'];
const VALID_RECEIPT_TYPES = ['CSR', 'DONATION', 'MEMBERSHIP_FEE'];
const VALID_PURPOSE_CATEGORIES = ['FOOD', 'EDUCATION', 'HEALTHCARE', 'BIO_DIVERSITY', 'OPERATIONS'];

function normalizeTimestamp(timestamp) {
  const date = new Date(timestamp);
  if (isNaN(date.getTime())) throw new Error(`Invalid timestamp: ${timestamp}`);
  return date.toISOString();
}

function validateCommonField(field, value) {
  switch (field) {
    case 'eventId':
    case 'organisationRef':
    case 'sourceRecordReference':
      if (typeof value !== 'string' || value.trim() === '') {
        throw new Error(`Invalid ${field}: must be a non-empty string`);
      }
      break;
    case 'fundingProvenanceReference':
      if (typeof value !== 'string' ||
          !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)) {
        throw new Error('Invalid fundingProvenanceReference');
      }
      break;
    case 'fundingProvenanceHash':
      if (typeof value !== 'string' || !/^[0-9a-f]{64}$/i.test(value)) {
        throw new Error('Invalid fundingProvenanceHash');
      }
      break;
    case 'sequenceNumber':
      if (!Number.isInteger(value) || value < 1) {
        throw new Error(`Invalid sequenceNumber: ${value}. Must be a positive integer`);
      }
      break;
    case 'simulated':
      if (value !== true) throw new Error(`Invalid simulated: ${value}. Must be true for prototype events`);
      break;
    case 'occurredAt':
      return normalizeTimestamp(value);
  }
  return value;
}

function validateContributionField(field, value) {
  switch (field) {
    case 'sourceOrigin':
      if (!VALID_SOURCE_ORIGINS.includes(value)) throw new Error(`Invalid sourceOrigin: ${value}`);
      break;
    case 'fundNature':
      if (!VALID_FUND_NATURES.includes(value)) throw new Error(`Invalid fundNature: ${value}`);
      break;
    case 'receiptType':
      if (!VALID_RECEIPT_TYPES.includes(value)) throw new Error(`Invalid receiptType: ${value}`);
      break;
    case 'purposeCategory':
      if (!VALID_PURPOSE_CATEGORIES.includes(value)) throw new Error(`Invalid purposeCategory: ${value}`);
      break;
    case 'currency':
      if (value !== 'INR') throw new Error(`Invalid currency: ${value}. Must be INR`);
      break;
    case 'amount':
      if (typeof value !== 'string' || !/^\d+\.\d{2}$/.test(value)) {
        throw new Error(`Invalid amount format: ${value}. Must be decimal string with 2 decimal places (e.g., "50000.00")`);
      }
      break;
  }
  return value;
}

/** Creates a deterministic canonical JSON representation of a supported event. */
function canonicalizeEvent(event) {
  if (!event || typeof event !== 'object' || Array.isArray(event)) {
    throw new Error('Event must be an object');
  }

  const eventKeys = Object.keys(event);
  for (const key of eventKeys) {
    if (!SUPPORTED_FIELDS.includes(key)) {
      throw new Error(`Unsupported field: ${key}. Supported fields: ${SUPPORTED_FIELDS.join(', ')}`);
    }
  }

  if (!VALID_EVENT_TYPES.includes(event.eventType)) {
    throw new Error(`Invalid eventType: ${event.eventType}. Must be one of: ${VALID_EVENT_TYPES.join(', ')}`);
  }

  const requiredFields = event.eventType === 'MEAL_DISTRIBUTION_VERIFIED'
    ? MEAL_FIELDS
    : CONTRIBUTION_FIELDS;
  const hasProvenanceReference = Object.prototype.hasOwnProperty.call(event, 'fundingProvenanceReference');
  const hasProvenanceHash = Object.prototype.hasOwnProperty.call(event, 'fundingProvenanceHash');
  if (hasProvenanceReference !== hasProvenanceHash) {
    throw new Error('Funding provenance reference and hash must be supplied together');
  }
  const allowedFields = new Set([
    ...requiredFields,
    ...(event.eventType === 'MEAL_DISTRIBUTION_VERIFIED' && hasProvenanceReference
      ? MEAL_PROVENANCE_FIELDS
      : []),
  ]);

  for (const key of eventKeys) {
    if (!allowedFields.has(key)) throw new Error(`Unsupported field for ${event.eventType}: ${key}`);
  }
  for (const field of requiredFields) {
    if (!(field in event)) throw new Error(`Missing required field: ${field}`);
    if (event[field] === undefined || event[field] === null) {
      throw new Error(`Field ${field} cannot be null or undefined`);
    }
  }

  const normalized = {};
  const fieldsToSerialize = event.eventType === 'MEAL_DISTRIBUTION_VERIFIED' && hasProvenanceReference
    ? [...requiredFields, ...MEAL_PROVENANCE_FIELDS]
    : requiredFields;
  for (const field of [...fieldsToSerialize].sort()) {
    let value = event[field];
    if (COMMON_FIELDS.includes(field)) value = validateCommonField(field, value);
    if (field === 'eventType' && !VALID_EVENT_TYPES.includes(value)) {
      throw new Error(`Invalid eventType: ${value}`);
    }
    if (event.eventType === 'CONTRIBUTION_RECEIVED' && !COMMON_FIELDS.includes(field)) {
      value = validateContributionField(field, value);
    }
    if (field === 'mealCount' && (!Number.isInteger(value) || value < 0)) {
      throw new Error(`Invalid mealCount: ${value}. Must be a non-negative integer`);
    }
    if (MEAL_PROVENANCE_FIELDS.includes(field)) value = validateCommonField(field, value);
    normalized[field] = value;
  }
  return JSON.stringify(normalized);
}

function parseCanonicalEvent(canonicalEvent) {
  try {
    const event = JSON.parse(canonicalEvent);
    canonicalizeEvent(event);
    return event;
  } catch (error) {
    throw new Error(`Invalid canonical event: ${error.message}`);
  }
}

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
