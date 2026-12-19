# LoveAll Transparency Ledger - Prototype

## Overview

This directory contains a **local prototype implementation** for salted event hashing as part of the LoveAll Transparency Ledger project (Task 1). It is intentionally isolated from the main application's PostgreSQL database and uses a separate SQLite database.

---

## Why a Separate Local Database?

- **Isolation**: The prototype must not interfere with the production PostgreSQL database (hosted on Neon) or existing Prisma models/migrations.
- **Speed**: SQLite provides zero-configuration local storage for rapid prototyping and testing.
- **Privacy**: Salts are cryptographic secrets that must never leave the private local database. Using a separate file makes exclusion from Git straightforward.
- **Simplicity**: No migration management, no connection pooling, no network dependencies for the prototype phase.

**Database Location**: `backend/data/ledger-prototype.sqlite`
**Git Status**: Excluded via `.gitignore`

---

## Event Record Structure

Each simulated financial event contains the following fields (all synthetic):

| Field | Type | Description |
|-------|------|-------------|
| `eventId` | string | Unique event identifier (e.g., `EVT-SIM-001`) |
| `organisationRef` | string | Synthetic organisation reference (e.g., `ORG-SIM-001`) |
| `sequenceNumber` | integer | Sequential event number |
| `eventType` | string | Financial event type (`CONTRIBUTION_RECEIVED`) |
| `sourceRecordReference` | string | Synthetic source record reference |
| `sourceOrigin` | string | `DOMESTIC` or `FOREIGN` |
| `fundNature` | string | `GENERAL` or `CORPUS` |
| `receiptType` | string | `CSR`, `DONATION`, or `MEMBERSHIP_FEE` |
| `purposeCategory` | string | `FOOD`, `EDUCATION`, `HEALTHCARE`, `BIO_DIVERSITY`, or `OPERATIONS` |
| `amount` | string | Fixed-precision decimal string (e.g., `50000.00`) |
| `currency` | string | Always `INR` |
| `occurredAt` | string | ISO 8601 UTC timestamp |
| `simulated` | boolean | Always `true` for prototype events |

**Fields deliberately excluded (not simulated):**
- Real donor names, email addresses, phone numbers
- Beneficiary information
- Real payment references
- Authentication tokens
- Personal information
- Raw photographs or document contents

---

## Canonicalization

**File**: `eventCanonicalizer.js`

The canonicalization process ensures the same logical event always produces the identical byte representation for hashing:

1. **Property Ordering**: Fields are sorted alphabetically by key name before serialization
2. **Timestamp Normalization**: All timestamps converted to ISO 8601 UTC with millisecond precision
3. **Amount Preservation**: Decimal amounts kept as strings (no floating-point conversion)
4. **Validation**: Rejects unsupported fields, missing fields, null/undefined values, and invalid enum values
5. **Deterministic Output**: Uses `JSON.stringify` on pre-sorted object (insertion order preserved in Node.js)

```javascript
// Example: same logical event always produces this canonical form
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

---

## Salt Generation

**File**: `eventHash.service.js`

- **Algorithm**: `crypto.randomBytes(32)` - cryptographically secure pseudo-random number generator (CSPRNG)
- **Length**: 32 bytes (256 bits)
- **Uniqueness**: Fresh salt generated for every single event
- **Storage**: Salt stored **only** in the private SQLite database (column: `salt`)
- **Exposure**: Never logged, never returned in API responses, never included in public event representation

```javascript
// Salt generation
const salt = crypto.randomBytes(32); // 32 bytes = 64 hex characters
```

---

## Salted SHA-256 Hashing

**File**: `eventHash.service.js`

### Hash Computation

```
hash = SHA-256(salt || length || canonical_event)
```

Where:
- `salt` = 32-byte random value
- `length` = 4-byte big-endian integer representing canonical event byte length
- `canonical_event` = UTF-8 encoded canonical JSON string
- `||` = concatenation

The length prefix prevents ambiguity in the concatenation boundary.

### Verification

Verification uses Node.js `crypto.timingSafeEqual()` to prevent timing attacks:

```javascript
const isValid = crypto.timingSafeEqual(
  Buffer.from(computedHash, 'hex'),
  Buffer.from(storedHash, 'hex')
);
```

---

## Where Salts Are Stored

| Location | Contains Salt? | Notes |
|----------|----------------|-------|
| SQLite database (`events.salt` column) | ✅ Yes | Private, local only |
| Public event representation (`getEventById`, `getAllEvents`) | ❌ No | Stripped before return |
| Console output / logs | ❌ No | Never logged |
| API responses | ❌ No | Not exposed |
| Git repository | ❌ No | Database file in `.gitignore` |

---

## How to Seed Events

```bash
cd backend
node src/ledger-prototype/seedEvents.js
```

This inserts (idempotently) three simulated events:
- `EVT-SIM-001`: CONTRIBUTION_RECEIVED, DOMESTIC, GENERAL, DONATION, EDUCATION, INR 50,000.00
- `EVT-SIM-002`: CONTRIBUTION_RECEIVED, DOMESTIC, GENERAL, CSR, HEALTHCARE, INR 75,000.00
- `EVT-SIM-003`: CONTRIBUTION_RECEIVED, DOMESTIC, CORPUS, DONATION, FOOD, INR 25,000.00

---

## How to Verify Hashes

```bash
cd backend
node src/ledger-prototype/verifyEvents.js
```

Expected output:
```
LOVEALL LEDGER EVENT VERIFICATION

EVT-SIM-001  PASS
EVT-SIM-002  PASS
EVT-SIM-003  PASS

Total Events: 3
Verified:     3
Failed:       0

TASK 1: COMPLETE
```

---

## Running Tests

```bash
cd backend
npm test -- tests/ledger-prototype/eventHash.test.js
```

Or run all tests:
```bash
npm test
```

---

## What Is Simulated

- Financial event records with synthetic data
- Salt generation and storage
- Hash generation and verification
- Local SQLite persistence

---

## What Is NOT Included Yet (Future Tasks)

- ❌ Merkle trees
- ❌ Merkle proofs
- ❌ Blocks / block headers
- ❌ Previous block hashes
- ❌ Foundation signatures
- ❌ Independent witness signatures
- ❌ Digital signature finalization
- ❌ Receipt generation
- ❌ Daily block hash display
- ❌ Public blockchain integration
- ❌ Ethereum / Polygon / Hyperledger / any public blockchain
- ❌ Cryptocurrency / smart contracts
- ❌ Real payment gateways

---

## Security and Privacy Assumptions

1. **Local Trust**: The SQLite database file is assumed to be on a trusted, access-controlled machine
2. **Salt Secrecy**: Security relies entirely on salt confidentiality - if salts are exposed, hashes can be recomputed
3. **Integrity Only**: A valid hash proves the stored record matches the original commitment - it does **not** prove the underlying financial event actually occurred
4. **No Non-Repudiation**: This prototype does not provide digital signatures or witness attestations
5. **Prototype Scope**: This is a **local prototype only** - not approved for production use

---

## Foundation Technology Stack Review Required

**IMPORTANT**: The Atria Foundation's actual technology-stack document must be reviewed before any production integration. This isolated SQLite setup is **not** Foundation-approved and does not represent the final architecture. It serves only as a cryptographic primitive validation for Task 1.

---

## File Structure

```
backend/
├── src/
│   └── ledger-prototype/
│       ├── database.js           # SQLite connection & schema
│       ├── eventCanonicalizer.js # Deterministic serialization
│       ├── eventHash.service.js  # Salted SHA-256 hashing
│       ├── eventRepository.js    # Data access layer
│       ├── seedEvents.js         # Seeds 3 simulated events
│       ├── verifyEvents.js       # Verification script
│       └── README.md             # This file
├── data/
│   └── ledger-prototype.sqlite   # Local database (gitignored)
└── tests/
    └── ledger-prototype/
        └── eventHash.test.js     # Jest tests
```

---

## Commands Summary

| Command | Description |
|---------|-------------|
| `node src/ledger-prototype/seedEvents.js` | Seed 3 simulated events |
| `node src/ledger-prototype/verifyEvents.js` | Verify all event hashes |
| `npm test -- tests/ledger-prototype/eventHash.test.js` | Run prototype tests |
| `npm test` | Run all backend tests |