const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const EVENT_REVISIONS = Object.freeze({
  RECORD_CREATED: 1,
  PERSONAL_DETAILS_CORRECTED: 2,
  PERSONAL_DETAILS_ERASED: 3
});
const CANONICAL_FIELDS = Object.freeze([
  'eventId',
  'eventType',
  'lifecycleUuid',
  'revision',
  'simulated'
]);

function eventIdForRevision(lifecycleUuid, revision) {
  validateLifecycleUuid(lifecycleUuid);
  if (!Object.values(EVENT_REVISIONS).includes(revision)) {
    throw new Error('Invalid lifecycle revision');
  }
  return `${lifecycleUuid}:${revision}`;
}

function validateLifecycleUuid(lifecycleUuid) {
  if (typeof lifecycleUuid !== 'string' || !UUID_PATTERN.test(lifecycleUuid)) {
    throw new Error('Lifecycle UUID must be a cryptographically generated UUID v4');
  }
}

function createLifecycleEvent(lifecycleUuid, eventType, revision) {
  validateLifecycleUuid(lifecycleUuid);
  if (!Object.prototype.hasOwnProperty.call(EVENT_REVISIONS, eventType) || EVENT_REVISIONS[eventType] !== revision) {
    throw new Error('Lifecycle event type and revision do not match');
  }
  return {
    eventId: `${lifecycleUuid}:${revision}`,
    eventType,
    lifecycleUuid,
    revision,
    simulated: true
  };
}

function canonicalizeLifecycleEvent(event) {
  if (!event || typeof event !== 'object' || Array.isArray(event)) {
    throw new Error('Lifecycle event must be an object');
  }
  const keys = Object.keys(event);
  if (keys.length !== CANONICAL_FIELDS.length || CANONICAL_FIELDS.some(field => !Object.prototype.hasOwnProperty.call(event, field))) {
    throw new Error('Lifecycle event contains missing or extra fields');
  }
  if (!Object.prototype.hasOwnProperty.call(EVENT_REVISIONS, event.eventType) || EVENT_REVISIONS[event.eventType] !== event.revision) {
    throw new Error('Lifecycle event type and revision do not match');
  }
  if (event.simulated !== true) throw new Error('Lifecycle event must be simulated');
  validateLifecycleUuid(event.lifecycleUuid);
  if (event.eventId !== eventIdForRevision(event.lifecycleUuid, event.revision)) {
    throw new Error('Lifecycle event ID does not match its UUID and revision');
  }

  const canonical = {};
  for (const field of [...CANONICAL_FIELDS].sort()) canonical[field] = event[field];
  return JSON.stringify(canonical);
}

function parseCanonicalLifecycleEvent(canonicalEvent) {
  let event;
  try {
    event = JSON.parse(canonicalEvent);
  } catch (error) {
    throw new Error('Invalid canonical lifecycle event JSON');
  }
  if (canonicalizeLifecycleEvent(event) !== canonicalEvent) {
    throw new Error('Lifecycle event JSON is not in canonical form');
  }
  return event;
}

module.exports = {
  EVENT_REVISIONS,
  CANONICAL_FIELDS,
  createLifecycleEvent,
  eventIdForRevision,
  canonicalizeLifecycleEvent,
  parseCanonicalLifecycleEvent
};
