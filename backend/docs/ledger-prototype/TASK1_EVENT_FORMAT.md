# Task 1: Simulated Event Storage and Salted SHA-256 Hashing

> **LoveAll Transparency Ledger — Local Prototype**
> All event data, organisation references, amounts, and identifiers in this document are **simulated**. No real donor, beneficiary, or personal information is used.

---

## 1. Project Overview and Objective

Task 1 of the LoveAll Transparency Ledger prototype implements **simulated financial event storage with salted SHA-256 hashing** in a local, isolated SQLite database.

The objective is to:

- Accept simulated financial event records (synthetic data only).
- Produce a deterministic, canonical byte representation of each event.
- Generate a unique, cryptographically random salt per event.
- Compute a salted SHA-256 hash over the canonical event and salt.
- Store the canonical event, salt, and hash in a local SQLite database (`backend/data/ledger-prototype.sqlite`).
- Enable verification by recomputing the hash from the stored canonical event and salt.
- Detect tampering: any change to event data, salt, or stored hash produces a verification mismatch.

This prototype is **isolated from the production PostgreSQL database** used by the rest of the application. It is a local cryptographic-primitive validation step only — not approved for production use.

---

## 2. Scope and Assumptions

### In scope (Task 1)

| Area | Covered |
|------|---------|
| Event record structure | Simulated fields only; validated against an allowed set |
| Canonical JSON serialization | Deterministic alphabetical property ordering, ISO 8601 UTC timestamps |
| Salt generation | `crypto.randomBytes(32)` — 256-bit CSPRNG salt per event |
| Salted SHA-256 hashing | `SHA-256(salt || length || canonical_event)` |
| SQLite storage | `events` table in `backend/data/ledger-prototype.sqlite` |
| Hash verification | Recompute hash from stored canonical event + salt; timing-safe comparison |
| Tampering detection | Data, salt, or hash modification causes verification failure |
| Public vs private separation | Salt and hash never returned in public event representation |

### Out of scope (Task 1)

- Merkle trees, Merkle proofs, and block generation (Task 2)
- Digital signatures, dual signing, or receipts (future tasks)
- Public blockchain anchoring or smart contracts
- Real payment processing or real donor/beneficiary data

### Assumptions

1. The SQLite database file resides on a trusted, access-controlled local machine.
2. Salt confidentiality is essential — if salts are exposed, hashes can be recomputed by an attacker.
3. A valid hash proves the stored record matches the original commitment; it does **not** prove the underlying financial event actually occurred.
4. Database files (`ledger-prototype.sqlite`, `private-ledger.sqlite`) are excluded from Git via `.gitignore`.
5. All event data is simulated; no real financial or personal information is stored.

---

## 3. Event Record Structure

Each simulated financial event contains the following fields. All field names, types, and validation rules come directly from `src/ledger-prototype/eventCanonicalizer.js`.

| Field | Type | Description | Valid values / format |
|-------|------|-------------|----------------------|
| `eventId` | string | Unique event identifier | Non-empty string (e.g., `EVT-SIM-001`) |
| `organisationRef` | string | Synthetic organisation reference | Non-empty string (e.g., `ORG-SIM-001`) |
| `sequenceNumber` | integer | Sequential event number | Positive integer (≥ 1) |
| `eventType` | string | Financial event type | `CONTRIBUTION_RECEIVED` |
| `sourceRecordReference` | string | Synthetic source record reference | Non-empty string (e.g., `SIM-REC-001`) |
| `sourceOrigin` | string | Origin of funds | `DOMESTIC` or `FOREIGN` |
| `fundNature` | string | Nature of the fund | `GENERAL` or `CORPUS` |
| `receiptType` | string | Type of receipt | `CSR`, `DONATION`, or `MEMBERSHIP_FEE` |
| `purposeCategory` | string | Purpose category | `FOOD`, `EDUCATION`, `HEALTHCARE`, `BIO_DIVERSITY`, or `OPERATIONS` |
| `amount` | string | Fixed-precision decimal string | `^\d+\.\d{2}$` (e.g., `50000.00`) |
| `currency` | string | Currency code | Always `INR` |
| `occurredAt` | string | ISO 8601 UTC timestamp | Normalized to ISO 8601 UTC with milliseconds |
| `simulated` | boolean | Simulation flag | Always `true` |

### Fields deliberately excluded (not simulated)

- Real donor names, email addresses, phone numbers
- Beneficiary information
- Real payment references
- Authentication tokens
- Personal information
- Raw photographs or document contents

### Synthetic JSON example

```json
{
  "amount": "50000.00",
  "currency": "INR",
  "eventId": "EVT-SIM-001",
  "eventType": "CONTRIBUTION_RECEIVED",
  "fundNature": "GENERAL",
  "occurredAt": "2026-12-19T10:00:00.000Z",
  "organisationRef": "ORG-SIM-001",
  "purposeCategory": "EDUCATION",
  "receiptType": "DONATION",
  "sequenceNumber": 1,
  "simulated": true,
  "sourceOrigin": "DOMESTIC",
  "sourceRecordReference": "SIM-REC-001"
}
```

> This example is **simulated**. It is produced by the canonicalizer for `SIMULATED_EVENTS[0]` in `seedEvents.js` and is not a real financial transaction.

---

## 4. Three Simulated Financial Events

The following three events are defined in `src/ledger-prototype/seedEvents.js` (`SIMULATED_EVENTS`) and are used throughout Task 1 development, seeding, and testing. All are synthetic and clearly marked `simulated: true`.

| Event ID | Source Ref | Purpose Category | Receipt Type | Amount | Fund Nature | Source Origin | Occurred At (UTC) |
|----------|------------|------------------|--------------|--------|-------------|---------------|-------------------|
| `EVT-SIM-001` | `SIM-REC-001` | `EDUCATION` | `DONATION` | `50000.00` INR | `GENERAL` | `DOMESTIC` | `2026-12-19T10:00:00.000Z` |
| `EVT-SIM-002` | `SIM-REC-002` | `HEALTHCARE` | `CSR` | `75000.00` INR | `GENERAL` | `DOMESTIC` | `2026-12-19T11:30:00.000Z` |
| `EVT-SIM-003` | `SIM-REC-003` | `FOOD` | `DONATION` | `25000.00` INR | `CORPUS` | `DOMESTIC` | `2026-12-19T14:15:00.000Z` |

All three share `organisationRef: "ORG-SIM-001"` and `eventType: "CONTRIBUTION_RECEIVED"`.

---

## 5. Canonical JSON Serialization and Why It Is Required

### Why canonicalization is required

`JSON.stringify` property ordering is not guaranteed across JavaScript engines or insertions, and two objects with identical logical content can serialize to different byte strings. Since the hash input must be byte-identical for the same logical event (so that verification can reproduce the hash), a **deterministic canonical serialization** is required before hashing.

### Canonicalization process

Implemented in `src/ledger-prototype/eventCanonicalizer.js` (`canonicalizeEvent`):

1. **Reject unsupported fields** — any key not in `SUPPORTED_FIELDS` throws `Unsupported field: <key>`.
2. **Reject missing required fields** — every field in `SUPPORTED_FIELDS` must be present.
3. **Reject null/undefined values** — no field may be `null` or `undefined`.
4. **Validate each field** — enum fields checked against allowed lists; `amount` checked against `^\d+\.\d{2}$`; `currency` must be `INR`; `simulated` must be `true`; `sequenceNumber` must be a positive integer; string fields must be non-empty.
5. **Normalize timestamp** — `occurredAt` converted to ISO 8601 UTC with millisecond precision via `date.toISOString()`.
6. **Sort properties alphabetically** — fields ordered by key name (`amount`, `currency`, `eventId`, …).
7. **Serialize** — `JSON.stringify` on the pre-sorted object (insertion order is preserved in modern Node.js).

### Canonical field order (alphabetical)

`amount`, `currency`, `eventId`, `eventType`, `fundNature`, `occurredAt`, `organisationRef`, `purposeCategory`, `receiptType`, `sequenceNumber`, `simulated`, `sourceOrigin`, `sourceRecordReference`.

---

## 6. Random Salt Generation Using Node.js Crypto

Implemented in `src/ledger-prototype/eventHash.service.js` (`generateSalt`):

- **Module**: Node.js built-in `crypto`
- **Function**: `crypto.randomBytes(SALT_LENGTH)`
- **Salt length**: `SALT_LENGTH = 32` bytes (256 bits)
- **Generator**: Cryptographically secure pseudo-random number generator (CSPRNG)
- **Uniqueness**: A fresh salt is generated for every single event; salts are never reused across events
- **Return type**: `Buffer` (32 bytes)

```javascript
const SALT_LENGTH = 32; // 256 bits

function generateSalt() {
  return crypto.randomBytes(SALT_LENGTH);
}
```

Salts are converted to hex for storage via `saltToHex` (`salt.toString('hex')`) and reconstructed from hex via `hexToSalt` (`Buffer.from(hex, 'hex')`).

---

## 7. SHA-256 Hashing Procedure

Implemented in `src/ledger-prototype/eventHash.service.js`.

### Constants

| Constant | Value |
|----------|-------|
| `HASH_ALGORITHM` | `'sha256'` |
| `HASH_ENCODING` | `'hex'` |
| `SALT_LENGTH` | `32` bytes |

### Hash computation

The hash is computed as:

```
hash = SHA-256(salt || length || canonical_event)
```

Where `||` denotes byte concatenation:

| Component | Size | Encoding |
|-----------|------|----------|
| `salt` | 32 bytes | Raw bytes from `crypto.randomBytes` |
| `length` | 4 bytes | Big-endian unsigned 32-bit integer = byte length of canonical event UTF-8 buffer |
| `canonical_event` | variable | UTF-8 encoded canonical JSON string |

### Why the length prefix

The 4-byte big-endian length prefix prevents ambiguity at the concatenation boundary. Without it, if the canonical event began with bytes that could be confused with salt bytes, the split between salt and event data would be ambiguous during recomputation.

### Implementation

```javascript
function combineSaltAndEvent(salt, canonicalEvent) {
  const eventBuffer = Buffer.from(canonicalEvent, 'utf8');
  const lengthBuffer = Buffer.alloc(4);
  lengthBuffer.writeUInt32BE(eventBuffer.length, 0);
  return Buffer.concat([salt, lengthBuffer, eventBuffer]);
}

function generateEventHash(canonicalEvent) {
  const salt = generateSalt();
  const combined = combineSaltAndEvent(salt, canonicalEvent);

  const hash = crypto.createHash(HASH_ALGORITHM);
  hash.update(combined);
  const hashHex = hash.digest(HASH_ENCODING);

  return { salt, hash: hashHex };
}
```

### Output

- `salt`: `Buffer` (32 bytes)
- `hash`: 64-character lowercase hexadecimal SHA-256 digest string

---

## 8. Local SQLite Database Structure and Stored Columns

### Database file

- **Path**: `backend/data/ledger-prototype.sqlite`
- **Driver**: `better-sqlite3`
- **Journal mode**: WAL (`journal_mode = WAL`)
- **Foreign keys**: ON
- **Git status**: Excluded via `.gitignore` (`/data/ledger-prototype.sqlite`)

### Table: `events`

Implemented in `src/ledger-prototype/database.js` (`initializeDatabase`):

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT | Internal row identifier |
| `event_id` | TEXT | NOT NULL, UNIQUE | Event identifier (e.g., `EVT-SIM-001`) |
| `canonical_event` | TEXT | NOT NULL | Canonical JSON string of the event |
| `salt` | TEXT | NOT NULL | Salt stored as hex string |
| `event_hash` | TEXT | NOT NULL | Salted SHA-256 hash (64-char hex) |
| `created_at` | DATETIME | DEFAULT CURRENT_TIMESTAMP | Insertion timestamp |

### Indexes

| Index | Columns | Purpose |
|-------|---------|---------|
| `idx_events_event_id` | `event_id` | Fast lookup by event ID |
| `idx_events_created_at` | `created_at` | Ordering by insertion time |

### Stored data per event

| Value stored | Column | Public? |
|--------------|--------|---------|
| Canonical event JSON | `canonical_event` | Yes (via `getEventById`) |
| Salt (hex) | `salt` | No — private only |
| Hash (hex) | `event_hash` | No — private only |

---

## 9. Private Salt Storage and Privacy Safeguards

### Where salts are stored

| Location | Contains salt? | Notes |
|----------|----------------|-------|
| SQLite database (`events.salt` column) | ✅ Yes | Private, local only |
| Public event representation (`getEventById`, `getAllEvents`) | ❌ No | Salt stripped before return |
| Console output / logs | ❌ No | Never logged |
| API responses | ❌ No | Not exposed |
| Git repository | ❌ No | Database file in `.gitignore` |
| Private ledger database (`private-ledger.sqlite`) | ❌ No | Only event hashes stored |

### Safeguards

1. **Salt never leaves the private database** — `getEventById` and `getAllEvents` return only `canonical_event` (parsed JSON), never `salt` or `event_hash`.
2. **Salt accessible only through `getEventVerificationData`** — intended for internal verification use; returns `salt` as a `Buffer` reconstructed from hex.
3. **Never logged** — salt values and hashes are not printed to console or logs.
4. **Database excluded from Git** — `.gitignore` includes `/data/ledger-prototype.sqlite`.
5. **No actual salt values documented** — this document intentionally contains no salt values, private keys, or credentials.

---

## 10. Hash Reproduction and Verification Workflow

### Storage-time flow (`insertEvent` in `eventRepository.js`)

1. Canonicalize the raw event (`canonicalizeEvent`) — validates and produces deterministic JSON.
2. Check for duplicate `event_id` — if exists, return idempotent result (`created: false`).
3. Generate salt + hash (`generateEventHash`) — produces 32-byte salt and SHA-256 hex hash.
4. Convert salt to hex (`saltToHex`).
5. Insert row: `(event_id, canonical_event, salt, event_hash)` via parameterized query.
6. Return `{ eventId, hash, created: true, message }`.

### Verification-time flow (`verifyEventHash` in `eventHash.service.js`)

1. Retrieve stored verification data via `getEventVerificationData(eventId)` — returns `{ canonicalEvent, salt (Buffer), hash }`.
2. Recombine salt + canonical event using the same `combineSaltAndEvent` layout: `salt || length || canonical_event`.
3. Recompute SHA-256 hash (`crypto.createHash('sha256').update(combined).digest('hex')`).
4. Compare computed hash vs stored hash using `crypto.timingSafeEqual` — timing-safe to prevent timing attacks.
5. If lengths differ, `timingSafeEqual` throws; caught and treated as mismatch (`false`).
6. Return `true` (match) or `false` (mismatch).

### End-to-end verification script

`src/ledger-prototype/verifyEvents.js` (run via `npm run ledger:verify`) verifies all stored events by recomputing each hash from its stored canonical event and salt.

---

## 11. Tampering Detection Explanation

Verification fails (returns `false`) when any of the following is tampered with:

| Tamper type | Detection mechanism |
|-------------|---------------------|
| Event data modified (e.g., amount changed) | Canonical event changes → recomputed hash differs from stored hash |
| Salt modified | Different salt → different combined buffer → different hash |
| Stored hash modified | Recomputed hash no longer matches tampered stored hash |
| Canonical event corrupted / malformed | Recomputation over different bytes produces different hash |
| Length prefix tampered | Combined buffer boundary shifts → different hash input |

The test suite explicitly verifies:
- Verification fails when event data is changed (amount `50000.00` → `60000.00`)
- Verification fails when salt is changed (different random salt)
- Verification fails when hash is changed (fake hash `0`.repeat(64))

---

## 12. Actual Jest Test Coverage and Results

### Test file

`backend/tests/ledger-prototype/eventHash.test.js`

### Test setup

- `beforeAll`: `initializeDatabase()` — creates the `events` table
- `afterAll`: `closeDatabase()` — closes the SQLite connection
- `beforeEach`: `clearAllEvents()` — clears all rows for test isolation

### Test suites and cases

**Event Canonicalization** (6 tests)
- Canonicalizes event with deterministic property ordering
- Rejects event with unsupported fields
- Rejects event with missing required fields
- Rejects event with null/undefined fields
- Rejects invalid event type
- Rejects invalid amount format
- Normalizes timestamps to ISO 8601 UTC

**Salt Generation** (3 tests)
- Generates 32-byte salt (matches `SALT_LENGTH`)
- Generates unique salts for each event (same canonical input, different salts)
- Salts are unique across different events

**Hash Generation** (3 tests)
- Generates 64-character hex SHA-256 hash (matches `/^[0-9a-f]{64}$/`)
- Same canonical event with same salt produces same hash
- Different events produce different hashes

**Hash Verification** (5 tests)
- Verification passes for correct event and salt
- Verification fails when event data is changed
- Verification fails when salt is changed
- Verification fails when hash is changed
- Timing-safe comparison works correctly (does not throw, returns `true`)

**Event Repository** (7 tests)
- Stores three simulated events (count = 3, each with 64-char hash)
- Every event receives a unique salt (3 unique salts across 3 events)
- Stored hash can be verified (recompute from stored data → `true`)
- Retrieved event does not include salt or hash (public representation strips both)
- Duplicate event IDs handled idempotently (second insert returns `created: false`, count stays 1)
- Invalid event records are rejected (throws `Invalid amount format`)
- `getAllEvents` returns all stored events ordered by sequenceNumber

**Integration — Full Seed and Verify** (2 tests)
- Can seed and verify all three events (each recomputed hash matches stored hash)
- No salt is included in public event representation (keys exclude `salt`, `hash`, `event_hash`)

### Running the tests

```bash
cd backend

# Run Task 1 tests specifically
npm test -- tests/ledger-prototype/eventHash.test.js

# Run all ledger-prototype tests (Task 1 + Task 2)
npm test -- tests/ledger-prototype/

# Run all backend tests
npm test
```

> All tests must continue to pass. This document does not modify any source code, database, or test file.

---

## 13. Task 1 Completion Checklist

- [ ] Event record structure defined with all 13 supported fields
- [ ] Canonical JSON serialization: deterministic alphabetical ordering, ISO 8601 UTC timestamps, amount as decimal string
- [ ] Field validation: unsupported fields rejected, missing fields rejected, null/undefined rejected, enum and format checks enforced
- [ ] Salt generation: `crypto.randomBytes(32)`, unique per event, CSPRNG
- [ ] Salted SHA-256 hashing: `SHA-256(salt || 4-byte-length || canonical_event)`, 64-char hex output
- [ ] SQLite `events` table created with columns: `id`, `event_id` (UNIQUE), `canonical_event`, `salt`, `event_hash`, `created_at`
- [ ] Salt stored only in private database; excluded from public representation
- [ ] Hash verification: recompute from stored canonical event + salt, `crypto.timingSafeEqual` comparison
- [ ] Tampering detection: data, salt, or hash modification causes verification failure
- [ ] Duplicate event IDs handled idempotently
- [ ] Invalid event records rejected
- [ ] Jest tests pass (`tests/ledger-prototype/eventHash.test.js`)
- [ ] No source code, database, or test files modified
- [ ] No additional database created
- [ ] No actual salt values, private keys, or credentials included in documentation

---

## 14. Future Scope: Merkle Trees, Blocks, Dual Signatures and Receipts

The following items are **not part of Task 1** and are planned for later tasks:

### Task 2 (in progress / planned)

- **Merkle trees** — domain-separated hashing (`LeafHash = SHA256(0x00 || EventHashBytes)`, `ParentHash = SHA256(0x01 || LeftHashBytes || RightHashBytes)`), left-to-right pairing with duplicate-last-if-odd rule
- **Merkle proofs** — proof generation and verification against stored block Merkle roots
- **Private block generation** — sequential blocks with chained `previousBlockHash`, genesis block with 64 zero bytes, batch size of 2 events per block
- **Block chain integrity verification** — sequential block numbers, genesis previous hash, previous-hash linking, block hash reproducibility, Merkle root consistency
- **Private ledger database** — `backend/data/private-ledger.sqlite` (separate from Task 1 database)

### Future tasks (beyond Task 2)

- **Dual signatures** — Ed25519 key pairs for Foundation Signer and Independent Witness (`src/ledger-prototype/generateKeys.js`)
- **Digital signature finalization** — signing block headers / receipts
- **Receipt ID generation** — formal receipt identifiers for verified events
- **Public Merkle proof APIs** — endpoints to prove event inclusion
- **Daily public hash display** — periodic public commitment of ledger state
- **Public blockchain anchoring** — not Ethereum, Polygon, Hyperledger, or any public blockchain; not cryptocurrency or smart contracts

---

## File Locations Reference

| Item | Path |
|------|------|
| Event database | `backend/data/ledger-prototype.sqlite` (gitignored) |
| Database module | `backend/src/ledger-prototype/database.js` |
| Canonicalizer | `backend/src/ledger-prototype/eventCanonicalizer.js` |
| Hash service | `backend/src/ledger-prototype/eventHash.service.js` |
| Event repository | `backend/src/ledger-prototype/eventRepository.js` |
| Seed script | `backend/src/ledger-prototype/seedEvents.js` |
| Verify script | `backend/src/ledger-prototype/verifyEvents.js` |
| Task 1 tests | `backend/tests/ledger-prototype/eventHash.test.js` |
| This document | `backend/docs/ledger-prototype/TASK1_EVENT_FORMAT.md` |
