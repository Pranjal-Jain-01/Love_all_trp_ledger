# LoveAll Transparency Ledger - Prototype

## Overview

This directory contains a **local prototype implementation** for the LoveAll Transparency Ledger project. It is intentionally isolated from the main application's PostgreSQL database and uses separate SQLite databases.

- **Task 1**: Salted event hashing (local prototype database)
- **Task 2**: Merkle trees, Merkle proofs, and private block generation (private ledger database)

---

## Why Separate Local Databases?

- **Isolation**: The prototype must not interfere with the production PostgreSQL database (hosted on Neon) or existing Prisma models/migrations.
- **Speed**: SQLite provides zero-configuration local storage for rapid prototyping and testing.
- **Privacy**: Salts are cryptographic secrets that must never leave the private local database. Using separate files makes exclusion from Git straightforward.
- **Simplicity**: No migration management, no connection pooling, no network dependencies for the prototype phase.

**Database Locations**:
- Event Database: `backend/data/ledger-prototype.sqlite` (Task 1)
- Private Ledger: `backend/data/private-ledger.sqlite` (Task 2)

**Git Status**: Both excluded via `.gitignore`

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

## Salted SHA-256 Hashing (Task 1)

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

## Merkle Tree Generation (Task 2)

**File**: `merkleTree.service.js`

### Domain Separation

To prevent cross-protocol attacks, we use domain-separated hashing:

- **Leaf Hash**: `LeafHash = SHA256(0x00 || EventHashBytes)`
- **Parent Hash**: `ParentHash = SHA256(0x01 || LeftHashBytes || RightHashBytes)`

All resulting Merkle hashes are 64-character hexadecimal SHA-256 digests.

### Pairing Rule (Left-to-Right, Duplicate-Last-If-Odd)

At every Merkle level:
1. Combine hashes from left to right
2. Pair consecutive hashes
3. If the number of hashes is odd, duplicate the final hash to form a pair
4. Continue until only one hash remains
5. That final hash is the Merkle root

**Example with three leaves (A, B, C):**

```
Level 0 (Leaves):  A, B, C
Level 1:           Hash(A,B), Hash(C,C)    ← C duplicated to pair with itself
Level 2 (Root):    Hash(Hash(A,B), Hash(C,C))
```

This rule is documented and used consistently in both generation and verification.

### Event Ordering

Events are sorted deterministically:
1. By `sequenceNumber` (ascending)
2. By `eventId` as tie-breaker (lexicographic)

### Supported Leaf Counts

- 1 leaf: Leaf hash becomes root
- 2 leaves: Single parent hash
- 3+ leaves: Full tree with odd-leaf duplication at each level as needed

---

## Merkle Proof Generation and Verification (Task 2)

**Files**: `merkleProof.service.js`, `verifyEvent.js`

### Proof Structure

A Merkle proof contains:
- `eventId`: The event identifier
- `eventHash`: The original salted event hash (64-char hex)
- `leafHash`: The domain-separated leaf hash (0x00 prefix)
- `leafIndex`: Position in the ordered leaf array (0-based)
- `leafCount`: Total number of leaves in the tree
- `siblings`: Array of `{ hash, position }` objects for each level
  - `position`: "LEFT" or "RIGHT" indicating sibling's position relative to current node
- `merkleRoot`: The Merkle root of the block
- `blockNumber`: Block reference
- Domain separation and pairing rule metadata

### Verification Process

1. Validate proof structure and hash formats
2. Verify `eventHash` produces the `leafHash` (domain separation check)
3. Recompute root by iteratively hashing with siblings:
   - If sibling is LEFT: `parent = SHA256(0x01 || sibling || current)`
   - If sibling is RIGHT: `parent = SHA256(0x01 || current || sibling)`
4. Compare final root against expected Merkle root using timing-safe comparison
5. Return VALID/INVALID/ERROR with reason

**Critical**: The verification compares against the **stored block's Merkle root**, not the root inside the proof.

### Tampering Detection

Verification fails when:
- Original event data is modified (salted hash changes)
- Event hash in proof is modified
- Sibling hash is modified
- Sibling position (LEFT/RIGHT) is flipped
- Merkle root is modified
- Proof structure is malformed

---

## Private Block Generation (Task 2)

**Files**: `block.service.js`, `buildBlocks.js`

### Block Structure

Each block contains:
- `blockNumber`: Sequential block number (1, 2, 3...)
- `blockVersion`: Version string (e.g., "1.0.0")
- `createdAt`: ISO 8601 UTC timestamp
- `eventCount`: Number of events in this block
- `merkleRoot`: Merkle root of block's events
- `previousBlockHash`: Hash of previous block (64 zeros for genesis)
- `blockHash`: SHA-256 of canonical block header
- `hashAlgorithm`: "SHA-256"
- `pairingRule`: "duplicate-last-if-odd"

### Genesis Block

Block 1 uses a documented genesis previous-block hash: 64-character zero string (`0`.repeat(64))

### Subsequent Blocks

For every subsequent block:
```
previousBlockHash = previous block's actual blockHash
```

### Block Hash Calculation

The block hash is computed deterministically from a canonical block header:

```
blockHash = SHA256(canonicalHeader)
```

Where `canonicalHeader` is JSON with deterministic property ordering:
```json
{
  "blockNumber": 1,
  "blockVersion": "1.0.0",
  "createdAt": "2026-12-19T14:18:15.257Z",
  "eventCount": 2,
  "merkleRoot": "ab0b82221e099d3c045c1609919ceac353ce9058e02849e15697e52897c6bc6e",
  "previousBlockHash": "0000000000000000000000000000000000000000000000000000000000000000",
  "hashAlgorithm": "SHA-256",
  "pairingRule": "duplicate-last-if-odd"
}
```

### Event Batching

Default batch size: 2 events per block
- Block 1: EVT-SIM-001, EVT-SIM-002
- Block 2: EVT-SIM-003

Configurable via `batchSize` option.

### Idempotency

Block generation is idempotent:
- Re-running does not duplicate existing blocks
- Uses `UNIQUE` constraint on `block_number`
- Uses `UNIQUE` constraint on `(block_number, event_id)` for event memberships
- Database transactions ensure atomicity

---

## Private Ledger Storage (Task 2)

**File**: `block.service.js` (separate database: `private-ledger.sqlite`)

### Tables

**ledger_blocks**
- `id` (PK), `block_number` (UNIQUE), `block_version`, `created_at`, `event_count`
- `merkle_root`, `previous_block_hash`, `block_hash` (UNIQUE)
- `hash_algorithm`, `pairing_rule`

**ledger_block_events**
- `id` (PK), `block_number` (FK), `event_id`, `event_hash`, `leaf_index`
- Unique constraint: `(block_number, event_id)`

### Privacy Guarantees

| Data | Event Database | Private Ledger |
|------|----------------|----------------|
| Canonical event JSON | ✅ Yes | ❌ No |
| Private salts | ✅ Yes | ❌ No |
| Event hashes | ✅ Yes | ✅ Yes (reference only) |
| Merkle roots | ❌ No | ✅ Yes |
| Block headers | ❌ No | ✅ Yes |
| Block hashes | ❌ No | ✅ Yes |

**Never stored in private ledger**: Raw event JSON, private salts, amounts, personal data.

---

## Block Chain Integrity Verification (Task 2)

**Files**: `block.service.js`, `verifyChain.js`

The `verifyBlockChain()` function checks:

1. **Sequential block numbers**: 1, 2, 3... with no gaps
2. **Genesis previous hash**: Block 1's `previous_block_hash` equals 64 zeros
3. **Previous hash linking**: Each block's `previous_block_hash` equals previous block's `block_hash`
4. **Block hash reproducibility**: Each block's `block_hash` matches recomputed header hash
5. **Merkle root consistency**: Each block's `merkle_root` matches recomputed Merkle tree from its event memberships

Returns per-block and overall verification status.

**Note**: This provides cryptographic integrity of the committed data structure. It does not claim finality - Foundation and witness signatures will be implemented in a later task.

---

## Where Salts Are Stored

| Location | Contains Salt? | Notes |
|----------|----------------|-------|
| SQLite database (`events.salt` column) | ✅ Yes | Private, local only |
| Public event representation (`getEventById`, `getAllEvents`) | ❌ No | Stripped before return |
| Console output / logs | ❌ No | Never logged |
| API responses | ❌ No | Not exposed |
| Git repository | ❌ No | Database files in `.gitignore` |
| Private ledger database | ❌ No | Only event hashes stored |

---

## How to Run the Prototype

### Task 1: Event Hashing

```bash
cd backend

# Seed events (idempotent)
npm run ledger:seed
# or: node src/ledger-prototype/seedEvents.js

# Verify all event hashes
npm run ledger:verify
# or: node src/ledger-prototype/verifyEvents.js
```

### Task 2: Merkle Trees and Blocks

```bash
cd backend

# Build blocks from seeded events
npm run ledger:build-blocks
# or: node src/ledger-prototype/buildBlocks.js

# Verify block chain integrity
npm run ledger:verify-chain
# or: node src/ledger-prototype/verifyChain.js

# Verify specific event in its block (generates and verifies Merkle proof)
npm run ledger:verify-event -- EVT-SIM-001
# or: node src/ledger-prototype/verifyEvent.js EVT-SIM-001
```

### Running Tests

```bash
cd backend

# Run all prototype tests (Task 1 + Task 2)
npm test -- tests/ledger-prototype/

# Run specific test suites
npm test -- tests/ledger-prototype/eventHash.test.js     # Task 1
npm test -- tests/ledger-prototype/merkleTree.test.js   # Merkle tree
npm test -- tests/ledger-prototype/merkleProof.test.js  # Merkle proofs
npm test -- tests/ledger-prototype/block.service.test.js # Blocks

# Run all backend tests
npm test
```

---

## Example: Three-Leaf Merkle Tree Walkthrough

Given three event hashes (simplified to 8 chars for readability):
- A = `aaaaaaaa`
- B = `bbbbbbbb`
- C = `cccccccc`

**Step 1: Compute leaf hashes (0x00 prefix)**
- Leaf(A) = SHA256(0x00 || A) = `leafA`
- Leaf(B) = SHA256(0x00 || B) = `leafB`
- Leaf(C) = SHA256(0x00 || C) = `leafC`

**Step 2: Level 1 - Pair left to right, duplicate last if odd**
- Pair 1: (leafA, leafB) → Parent1 = SHA256(0x01 || leafA || leafB)
- Pair 2: (leafC, leafC) → Parent2 = SHA256(0x01 || leafC || leafC) ← C duplicated

**Step 3: Level 2 (Root)**
- Root = SHA256(0x01 || Parent1 || Parent2)

**Proof for C (index 2):**
- Leaf hash: leafC
- Siblings: [leafC (LEFT, duplicated), Parent1 (RIGHT)]
- Verification: Hash(leafC, leafC) → Parent2, then Hash(Parent1, Parent2) → Root ✓

---

## What Is Simulated (Task 1 + Task 2)

- Financial event records with synthetic data
- Salt generation and storage (32-byte CSPRNG)
- Salted SHA-256 hash generation and verification
- Merkle tree construction with domain separation
- Merkle proof generation and verification
- Private block generation with chained hashes
- Block chain integrity verification
- Local SQLite persistence (two separate databases)

---

## What Is NOT Included Yet (Future Tasks)

- ❌ Foundation signatures (Ed25519)
- ❌ Independent witness signatures
- ❌ Digital signature finalization
- ❌ Receipt ID generation
- ❌ Public Merkle proof APIs
- ❌ Daily public hash display
- ❌ Public blockchain anchoring
- ❌ Ethereum, Polygon, Hyperledger, or any public blockchain
- ❌ Cryptocurrency or smart contracts
- ❌ Real payment gateways
- ❌ Real member, donor, payment, or beneficiary information

---

## Security and Privacy Assumptions

1. **Local Trust**: The SQLite database files are assumed to be on a trusted, access-controlled machine
2. **Salt Secrecy**: Security relies entirely on salt confidentiality - if salts are exposed, hashes can be recomputed
3. **Integrity Only**: A valid hash/Merkle proof proves the stored record matches the original commitment - it does **not** prove the underlying financial event actually occurred
4. **No Non-Repudiation**: This prototype does not provide digital signatures or witness attestations
5. **Prototype Scope**: This is a **local prototype only** - not approved for production use
6. **Merkle Proof Meaning**: A valid Merkle proof establishes that an event hash is included in the committed Merkle root. It does not prove that the underlying financial event is truthful or that its real-world impact occurred.

---

## Foundation Technology Stack Review Required

**IMPORTANT**: The Atria Foundation's actual technology-stack document must be reviewed before any production integration. This isolated SQLite setup is **not** Foundation-approved and does not represent the final architecture. It serves only as a cryptographic primitive validation for Task 1 and Task 2.

---

## File Structure

```
backend/
├── src/
│   └── ledger-prototype/
│       ├── database.js              # Event database (Task 1)
│       ├── eventCanonicalizer.js    # Deterministic serialization
│       ├── eventHash.service.js     # Salted SHA-256 hashing
│       ├── eventRepository.js       # Event data access
│       ├── seedEvents.js            # Seeds 3 simulated events
│       ├── verifyEvents.js          # Task 1 verification
│       ├── merkleTree.service.js    # Merkle tree generation
│       ├── merkleProof.service.js   # Merkle proof generation/verification
│       ├── block.service.js         # Private block generation & ledger
│       ├── buildBlocks.js           # Task 2 block builder script
│       ├── verifyChain.js           # Block chain verification script
│       ├── verifyEvent.js           # Event Merkle proof verification
│       └── README.md                # This file
├── data/
│   ├── ledger-prototype.sqlite      # Event database (gitignored)
│   └── private-ledger.sqlite        # Private ledger (gitignored)
└── tests/
    └── ledger-prototype/
        ├── eventHash.test.js        # Task 1 tests
        ├── merkleTree.test.js       # Merkle tree tests
        ├── merkleProof.test.js      # Merkle proof tests
        └── block.service.test.js    # Block service tests
```

---

## Commands Summary

| Command | Description |
|---------|-------------|
| `npm run ledger:seed` | Seed 3 simulated events (Task 1) |
| `npm run ledger:verify` | Verify all event hashes (Task 1) |
| `npm run ledger:build-blocks` | Build 2+ linked private blocks (Task 2) |
| `npm run ledger:verify-chain` | Verify block chain integrity (Task 2) |
| `npm run ledger:verify-event -- EVT-SIM-001` | Verify event with Merkle proof (Task 2) |
| `npm test` | Run all backend tests (191 tests) |