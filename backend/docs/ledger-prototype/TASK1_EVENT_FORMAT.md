# Task 1: Simulated Event Storage and Salted SHA-256 Hashing

## Technical Documentation for the LoveAll Transparency Ledger Prototype

---

## A. Project Overview

Task 1 establishes the foundational layer for the LoveAll Transparency Ledger prototype. It implements a **private, local ledger** that stores simulated financial events and protects their integrity using **salted SHA-256 hashing**.

This task serves as the groundwork for subsequent tasks that will introduce Merkle trees, private blocks, previous-block hash linking, Foundation signatures, independent witness signatures, receipt generation, and final verification.

**Role in the prototype**: Task 1 provides the canonical event format, deterministic serialization, per-event cryptographic salts, and verifiable hash commitments — all stored in an isolated SQLite database. No public blockchain, no distributed consensus, and no real donor data are involved.

---

## B. Scope

| Aspect | Status |
|--------|--------|
| **Data Type** | Simulated financial events only (synthetic data) |
| **Real Data** | No real donor, member, beneficiary, or payment data stored |
| **Storage** | Local SQLite database (`backend/data/ledger-prototype.sqlite`) |
| **Blockchain** | No public blockchain involved |
| **Cryptography** | Salted SHA-256 event hashing only |
| **Merkle Trees** | Not implemented (future task) |
| **Block Linking** | Not implemented (future task) |
| **Signatures** | Not implemented (future task) |
| **Receipts** | Not implemented (future task) |

All values in this prototype are **synthetic** and clearly marked with `simulated: true`.

---

## C. Event Record Structure

Every event in the prototype contains exactly the following **13 fields**. Field order in storage is alphabetical (see Section E).

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `eventId` | String | Non-empty, unique | Unique identifier (e.g., `EVT-SIM-001`) |
| `organisationRef` | String | Non-empty | Reference to organisation (e.g., `ORG-SIM-001`) |
| `sequenceNumber` | Integer | ≥ 1 | Sequence within organisation |
| `eventType` | String | Enum: `CONTRIBUTION_RECEIVED` | Type of financial event |
| `sourceRecordReference` | String | Non-empty | Reference to source record (e.g., `SIM-REC-001`) |
| `sourceOrigin` | String | Enum: `DOMESTIC`, `FOREIGN` | Origin of funds |
| `fundNature` | String | Enum: `GENERAL`, `CORPUS` | Nature of fund |
| `receiptType` | String | Enum: `CSR`, `DONATION`, `MEMBERSHIP_FEE` | Type of receipt |
| `purposeCategory` | String | Enum: `FOOD`, `EDUCATION`, `HEALTHCARE`, `BIO_DIVERSITY`, `OPERATIONS` | Purpose of funds |
| `amount` | String | Decimal with 2 places (e.g., `50000.00`) | Amount as string to preserve precision |
| `currency` | String | Fixed: `INR` | Currency code |
| `occurredAt` | String | ISO 8601 UTC (normalized) | Event timestamp |
| `simulated` | Boolean | Must be `true` | Explicit simulation marker |

### Realistic Synthetic JSON Example

```json
{
  "eventId": "EVT-SIM-001",
  "organisationRef": "ORG-SIM-001",
  "sequenceNumber": 1,
  "eventType": "CONTRIBUTION_RECEIVED",
  "sourceRecordReference": "SIM-REC-001",
  "sourceOrigin": "DOMESTIC",
  "fundNature": "GENERAL",
  "receiptType": "DONATION",
  "purposeCategory": "EDUCATION",
  "amount": "50000.00",
  "currency": "INR",
  "occurredAt": "2026-12-19T10:00:00.000Z",
  "simulated": true
}
```

> **Note**: The `amount` is stored as a **string** (`"50000.00"`) not a number, to avoid floating-point representation issues. The `occurredAt` timestamp is normalized to ISO 8601 UTC with millisecond precision.

---

## D. Simulated Event Records

The prototype seeds exactly **three simulated events** into the database. All values are synthetic.

| Event ID | Organisation | Seq | Event Type | Source Origin | Fund Nature | Receipt Type | Purpose | Amount (INR) | Occurred At (UTC) |
|----------|--------------|-----|------------|---------------|-------------|--------------|---------|--------------|-------------------|
| `EVT-SIM-001` | `ORG-SIM-001` | 1 | CONTRIBUTION_RECEIVED | DOMESTIC | GENERAL | DONATION | EDUCATION | 50,000.00 | 2026-12-19T10:00:00.000Z |
| `EVT-SIM-002` | `ORG-SIM-001` | 2 | CONTRIBUTION_RECEIVED | DOMESTIC | GENERAL | CSR | HEALTHCARE | 75,000.00 | 2026-12-19T11:30:00.000Z |
| `EVT-SIM-003` | `ORG-SIM-001` | 3 | CONTRIBUTION_RECEIVED | DOMESTIC | CORPUS | DONATION | FOOD | 25,000.00 | 2026-12-19T14:15:00.000Z |

> **All values above are simulated.** No real persons, organisations, or transactions are represented.

---

## E. Canonical Event Serialization

### Why Canonical JSON Is Required

Cryptographic hashing requires **deterministic input**. Standard `JSON.stringify()` does not guarantee property order across JavaScript engines or versions. Two logically identical events could produce different hash inputs if property order differs.

### How It Is Achieved

The `eventCanonicalizer.js` module enforces:

1. **Deterministic Property Ordering**
   - All 13 supported fields are sorted alphabetically by field name
   - The canonical object is constructed in this fixed order
   - Supported fields (alphabetical): `amount`, `currency`, `eventId`, `eventType`, `fundNature`, `occurredAt`, `organisationRef`, `purposeCategory`, `receiptType`, `sequenceNumber`, `simulated`, `sourceOrigin`, `sourceRecordReference`

2. **Timestamp Normalization**
   - Input timestamps are parsed and re-emitted as **ISO 8601 UTC with milliseconds**
   - Example: `2026-12-19T10:00:00Z` → `2026-12-19T10:00:00.000Z`

3. **Decimal Amount Representation**
   - Amounts are validated as strings matching `/^\d+\.\d{2}$/`
   - Stored and hashed as exact strings (e.g., `"50000.00"`)
   - No numeric conversion, no scientific notation

4. **Strict Validation**
   - All 13 fields are required
   - No `null` or `undefined` values allowed
   - No unsupported fields permitted
   - Enum values validated against allow-lists

### Canonical Output Example

For the first simulated event, the canonical JSON string (formatted for readability; actual is compact):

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

> This exact string (without whitespace) is the input to the hash function.

---

## F. Salt Generation

### Design Principles

| Property | Implementation |
|----------|----------------|
| **Length** | 32 bytes (256 bits) |
| **Source** | `crypto.randomBytes()` — Node.js CSPRNG |
| **Uniqueness** | Fresh salt generated for **every event** |
| **Storage** | Stored **only** in the private local SQLite database |
| **Exposure** | **Never** returned in public API responses, **never** printed in logs |
| **Reuse** | Salts are never reused across events |

### Code Reference (`eventHash.service.js`)

```javascript
const SALT_LENGTH = 32; // 256 bits

function generateSalt() {
  return crypto.randomBytes(SALT_LENGTH);
}
```

### Salt Storage Format

- In the database: stored as **hex string** (64 hex characters)
- In memory during verification: converted back to `Buffer` via `Buffer.from(hex, 'hex')`
- **No actual salt values appear in this documentation**

---

## G. SHA-256 Hash Generation

### Hashing Procedure

The hash is computed as:

```
SHA-256( salt (32 bytes) || length (4 bytes, big-endian) || canonical_event (UTF-8) )
```

Where `||` denotes concatenation.

### Why This Encoding?

- **Unambiguous separation**: The 4-byte length prefix prevents ambiguity if the canonical event happens to start with bytes that could be confused with the salt.
- **Fixed salt length**: 32 bytes is known, so the parser reads exactly 32 bytes for salt, then 4 bytes for length, then the remaining bytes for the event.
- **Deterministic**: Same salt + same canonical event → same hash.

### Flow Diagram

```mermaid
flowchart TD
    A[Simulated Event<br/>JavaScript Object] --> B[Canonical Event<br/>Serialization]
    B --> C[Canonical Event<br/>JSON String]
    D[Fresh Random Salt<br/>32 bytes CSPRNG] --> E[Combine:<br/>Salt || Length || Event]
    C --> E
    E --> F[SHA-256 Hash<br/>64 hex chars]
    F --> G[Stored Event Hash]
    D -.-> H[Stored Salt<br/>(hex, private)]
```

### Code Reference (`eventHash.service.js`)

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
  const hash = crypto.createHash('sha256');
  hash.update(combined);
  const hashHex = hash.digest('hex');
  return { salt, hash: hashHex };
}
```

### Output Format

- **Hash**: 64-character lowercase hex string (256 bits)
- **Salt**: 64-character lowercase hex string (stored privately)
- **Algorithm**: SHA-256 via Node.js `crypto` module

---

## H. Database Structure

### Database File

- **Path**: `backend/data/ledger-prototype.sqlite`
- **Type**: SQLite 3 (via `better-sqlite3` driver)
- **Mode**: WAL (Write-Ahead Logging) for concurrency
- **Git Status**: **Excluded** via `backend/.gitignore` (`/data/ledger-prototype.sqlite`)

### Table: `events`

| Column | Type | Constraints | Purpose |
|--------|------|-------------|---------|
| `id` | INTEGER | PRIMARY KEY, AUTOINCREMENT | Internal row identifier |
| `event_id` | TEXT | NOT NULL, UNIQUE | Business event ID (e.g., `EVT-SIM-001`) |
| `canonical_event` | TEXT | NOT NULL | Canonical JSON string (public representation) |
| `salt` | TEXT | NOT NULL | Salt as hex string (private, 64 chars) |
| `event_hash` | TEXT | NOT NULL | SHA-256 hash as hex string (64 chars) |
| `created_at` | DATETIME | DEFAULT CURRENT_TIMESTAMP | Insertion timestamp |

### Indexes

- `idx_events_event_id` on `event_id` — fast lookup by business ID
- `idx_events_created_at` on `created_at` — time-based queries

### Association Logic

| Component | Stored In | Accessible Publicly? |
|-----------|-----------|----------------------|
| Event fields | `canonical_event` column | Yes (via `getEventById`, `getAllEvents`) |
| Salt | `salt` column | **No** (only via internal `getEventVerificationData`) |
| Hash | `event_hash` column | **No** (only via internal `getEventVerificationData`) |

> **Important**: This SQLite database is **separate** from the application's main PostgreSQL database (managed by Prisma). It is a dedicated prototype store and will be replaced by the private ledger database in future tasks.

---

## I. Hash Verification

The verification process proves that the stored canonical event matches the committed hash, using the private salt.

### Verification Algorithm

```mermaid
flowchart TD
    A[Event ID] --> B[Retrieve Stored Record<br/>from SQLite]
    B --> C[Extract canonical_event<br/>(public)]
    B --> D[Extract salt<br/>(private, internal only)]
    B --> E[Extract event_hash<br/>(stored commitment)]
    C --> F[Recompute Hash:<br/>SHA-256(salt || len || canonical_event)]
    D --> F
    E --> G[Timing-Safe Comparison<br/>computed_hash === stored_hash]
    F --> G
    G --> H{Match?}
    H -->|Yes| I[PASS]
    H -->|No| J[FAIL]
```

### Code Reference (`verifyEvents.js`)

```javascript
function verifyAllEvents() {
  const events = getAllEvents(); // public canonical events only
  
  for (const event of events) {
    // Internal retrieval — includes private salt and hash
    const verificationData = getEventVerificationData(event.eventId);
    
    // Recompute using stored canonical event and private salt
    const isValid = verifyEventHash(
      verificationData.canonicalEvent,
      verificationData.salt,
      verificationData.hash
    );
    
    console.log(`${event.eventId}  ${isValid ? 'PASS' : 'FAIL'}`);
  }
}
```

### Timing-Safe Comparison

```javascript
function verifyEventHash(canonicalEvent, salt, expectedHash) {
  const combined = combineSaltAndEvent(salt, canonicalEvent);
  const hash = crypto.createHash('sha256');
  hash.update(combined);
  const computedHash = hash.digest('hex');
  
  return crypto.timingSafeEqual(
    Buffer.from(computedHash, 'hex'),
    Buffer.from(expectedHash, 'hex')
  );
}
```

### Verification Output Example

```
EVT-SIM-001  PASS
EVT-SIM-002  PASS
EVT-SIM-003  PASS

========================================
Total Events: 3
Verified:     3
Failed:       0
========================================

✅ TASK 1: COMPLETE
```

---

## J. Test Results

### Test Coverage Summary

| Test Suite | Tests | Status |
|------------|-------|--------|
| **Ledger Prototype (new)** | 27 | ✅ Passing |
| **Existing Backend Tests** | 82 | ✅ Passing |
| **Total** | **109** | ✅ **All Passing** |

### Ledger Prototype Test Categories (27 tests)

| Category | Tests | Key Assertions |
|----------|-------|----------------|
| Event Canonicalization | 7 | Deterministic ordering, field validation, timestamp normalization, enum validation, amount format |
| Salt Generation | 3 | 32-byte length, uniqueness per call, uniqueness across events |
| Hash Generation | 3 | 64-char hex, reproducibility, different events → different hashes |
| Hash Verification | 5 | Valid verification passes, tampered event fails, tampered salt fails, tampered hash fails, timing-safe |
| Event Repository | 7 | 3 events stored, unique salts per event, stored hash verifiable, public API excludes salt/hash, idempotent inserts, invalid events rejected, ordering by sequence |
| Integration (Seed & Verify) | 2 | Full seed + verify cycle, no salt/hash in public representation |

### Execution Verification

```bash
$ npm test
Test Suites: 8 passed, 8 total
Tests:       109 passed, 109 total
Snapshots:   0 total
Time:        32.843 s
```

> All 109 tests pass as of the current implementation. No test execution dates or specific run outputs are recorded here — the test suite itself serves as the living specification.

---

## K. Privacy and Security

### Personal Information Exclusion

- **No names**, emails, phone numbers, PAN, Aadhaar, or any PII
- **No real** donor, member, beneficiary, or payment identifiers
- All data is synthetic and tagged with `simulated: true`

### Per-Event Unique Salts

- Each event receives a **fresh 256-bit random salt**
- Prevents rainbow table attacks across events
- Ensures identical events produce different hashes
- Salt space: 2²⁵⁶ — collision probability negligible

### Salt Confidentiality

- Salts stored **only** in the private SQLite database
- **Never** returned by public repository methods (`getEventById`, `getAllEvents`)
- **Never** logged (seeding script logs only first 16 chars of hash)
- Accessible **only** via internal `getEventVerificationData()` for verification

### Database Excluded from Git

- `backend/.gitignore` includes: `/data/ledger-prototype.sqlite`
- Database is **local only** — not committed, not shared
- Each developer/CI run creates their own instance via seeding

### Hash Verification Scope

> **Important**: Hash verification proves **record integrity against the stored commitment**. It confirms that the canonical event data in the database has not been altered since the hash was generated.

**It does NOT prove**:
- That the underlying financial event actually occurred
- That the amount, purpose, or parties are truthful
- Any connection to external banking or accounting records
- Consensus or immutability beyond the local database file

This is a **private prototype commitment scheme**, not a public audit trail. Future tasks will add Merkle trees, block linking, and multi-party signatures to strengthen the trust model.

---

## L. Task 1 Completion Checklist

| # | Criterion | Status | Evidence |
|---|-----------|--------|----------|
| 1 | Three simulated events stored | ✅ | `seedEvents.js` inserts `EVT-SIM-001` through `EVT-SIM-003` |
| 2 | Unique salts generated per event | ✅ | 27 tests verify 32-byte unique salts via CSPRNG |
| 3 | SHA-256 hashes generated | ✅ | 64-char hex hashes stored in `event_hash` column |
| 4 | Hash reproduction successful | ✅ | `verifyEvents.js` reports PASS for all 3 events |
| 5 | Tampering detection tested | ✅ | Tests confirm modified event/salt/hash → verification FAIL |
| 6 | Private database excluded from Git | ✅ | `backend/.gitignore` contains `/data/ledger-prototype.sqlite` |
| 7 | Existing backend tests preserved | ✅ | 82 pre-existing tests + 27 new = 109 total passing |

---

## M. Scope of Future Tasks

The following features are **not implemented** in Task 1 and belong to subsequent tasks:

| Future Task | Description |
|-------------|-------------|
| **Merkle Trees** | Aggregate event hashes into Merkle roots for batch integrity |
| **Private Blocks** | Group events into blocks with Merkle root, timestamp, block height |
| **Previous-Block Hash Linking** | Chain blocks via `previousBlockHash` for append-only history |
| **Foundation Signatures** | Ed25519 signatures by Foundation authority over block headers |
| **Independent Witness Signatures** | Additional signatures from independent witnesses |
| **Receipt Generation** | Cryptographic receipts for contributors proving inclusion |
| **Final Verification** | End-to-end verification from event → receipt → block → chain |

Each future task will build on the canonical event format, salted hashing, and SQLite storage established in Task 1.

---

## Appendix: File Reference

| File | Purpose |
|------|---------|
| `backend/src/ledger-prototype/database.js` | SQLite connection, schema, WAL mode |
| `backend/src/ledger-prototype/eventCanonicalizer.js` | Deterministic serialization, validation |
| `backend/src/ledger-prototype/eventHash.service.js` | Salt generation, hash generation, verification |
| `backend/src/ledger-prototype/eventRepository.js` | Data access layer (insert, retrieve, verify) |
| `backend/src/ledger-prototype/seedEvents.js` | Seeds 3 simulated events (idempotent) |
| `backend/src/ledger-prototype/verifyEvents.js` | Verifies all stored event hashes |
| `backend/tests/ledger-prototype/eventHash.test.js` | 27 Jest tests covering all requirements |

---

*Document generated for the LoveAll Transparency Ledger prototype — Task 1 implementation.*