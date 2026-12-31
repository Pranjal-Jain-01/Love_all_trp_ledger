# End-to-End Receipt Test — What the Prototype Does Not Prove

**File:** `backend/tests/ledger-prototype/endtoend.receipt.test.js`
**Output:** `backend/tests/ledger-prototype/endtoend-receipt-output.txt`

## What the test demonstrates

Using only simulated data, the test walks through the complete ledger flow:

1. **Create & commit** a simulated event — salted SHA-256 hashing (Task 1)
2. **Build a private block** — Merkle tree + chained block hash (Task 2)
3. **Finalise the block** with both Ed25519 signatures — Foundation + Independent Witness (Task 3)
4. **Generate a receipt** and verify its Merkle proof — passes before any change
5. **Tamper the event record** — the receipt's salted-event-hash check fails, so verification fails
6. **Tamper the block hash** — the two-signature finalisation conditions fail (signed hash no longer matches current hash; block-hash integrity fails)

The receipt object is assembled from available block / signature / proof data (see note below).

## What the prototype does NOT prove

- **That a financial event actually occurred.** A valid hash / Merkle proof only shows the stored record matches the original commitment. It says nothing about the truthfulness of the underlying event or its real-world impact.
- **Genuine organisational independence or non-repudiation.** The Foundation and Independent Witness keys are separate simulated keypairs. Different fingerprints show key separation only; they do not establish separate operators, organisational control, real identities, or legal non-repudiation.
- **Integrity under hostile access.** Security assumes the SQLite files live on a trusted, access-controlled machine. If an attacker can write to the database, they can rewrite hashes, signatures, and block chains together.
- **Finality beyond this local ledger.** There is no anchoring to a public blockchain (Ethereum, Polygon, Hyperledger, etc.), no cryptocurrency, and no smart contract. "FINAL" means both simulated signatures were applied locally, nothing more.
- **Salt confidentiality.** If salts are exposed, salted hashes can be recomputed and the integrity guarantee collapses.

## Receipt and trusted public-key configuration

The prototype exposes `GET /api/prototype-ledger/receipt/:eventId` and `POST /api/prototype-ledger/receipt/verify`. Verification checks the event's salted commitment, Merkle proof, block hash, complete chain, FINAL status, both signatures, and distinct signer fingerprints. Altered receipt fields fail verification. Receipt-supplied keys are ignored.

Verification trusts the role public-key files in the locally configured `backend/data/signing-keys/` directory. Tests configure temporary public and private key files inside their isolated test directory. Operators must protect and configure these public keys through a trusted local deployment process; the API does not accept a key from a receipt. Private keys remain local prototype PEM files with filesystem permissions. This is not production-grade key management, and no KMS, HSM, key rotation, or organisational identity verification is implemented.
## Staff action needed

**Ask staff for help** if you cannot obtain the **Atria Foundation technology-stack document** or need to confirm an integration assumption. The prototype's README states the Foundation's actual technology-stack document must be reviewed before any production integration; this isolated SQLite setup is **not** Foundation-approved and does not represent the final architecture. In particular, confirm:

- Which trusted key-distribution and key-management service / HSM the Foundation will use for signing keys (vs. local prototype PEM files)
- Whether receipts will be issued on-chain or off-chain, and by what service
- The canonical block-header schema and hashing algorithm the Foundation standardises on
- How salt secrecy and database access control will be enforced in production

## Done when

A test shows a valid receipt proof passing before a record change and failing after the record is changed, and the team can demonstrate the complete flow using simulated data. ✅ All four tests pass; output saved to `endtoend-receipt-output.txt`.
