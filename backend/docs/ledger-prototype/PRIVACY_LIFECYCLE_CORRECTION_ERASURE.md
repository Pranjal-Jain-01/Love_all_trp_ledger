# Privacy Lifecycle Correction and Erasure Demonstration

This test-only prototype uses synthetic details stored in the ordinary SQLite database. Its separate private-ledger SQLite database commits only non-personal lifecycle metadata: a random opaque lifecycle UUID, event type, revision, and simulated marker.

The demonstration creates revision 1, `RECORD_CREATED`, then corrects the active ordinary record and appends revision 2, `PERSONAL_DETAILS_CORRECTED`. It then sets the active `personal_details` field to SQL `NULL` and appends revision 3, `PERSONAL_DETAILS_ERASED`. Each lifecycle transition appends a new ledger commitment. Existing ledger events, blocks, memberships, signatures, and commitments are not edited or deleted.

The shared opaque UUID deliberately links all three lifecycle events. The ledger therefore retains a visible correlation between their types and revisions. A salted hash commitment over non-personal metadata does not make this lifecycle anonymous, and SQL `NULL` only describes the active ordinary record. It does not guarantee removal from WAL files, backups, logs, crash artifacts, receipts, exports, or other historical copies.

The ordinary database transaction and private-ledger transaction are separate; they do not form an atomic cross-database transaction. A failure can leave the ordinary record transition committed without its ledger commitment, or leave a ledger append awaiting later signature work. The demonstration reports partial state and supports retry checks, but operators must account for those states.

This demonstration uses synthetic data only. It does not establish a production personal-data workflow, secure deletion, permanent erasure, or complete unlinkability guarantee.

## Reproducing the Demonstration

From PowerShell, run the focused test from the backend directory:

```powershell
Set-Location C:\Users\dell\Love_all_trp_ledger\backend
npm test -- --runTestsByPath tests/ledger-prototype/privacyLifecycle.test.js
```

The test exercises a synthetic correction-then-erasure lifecycle using isolated temporary SQLite databases and test signing keys. It checks these transitions:

1. `RECORD_CREATED` — revision 1 stores the synthetic initial details in the ordinary database's `privacy_demo_records.personal_details` field.
2. `PERSONAL_DETAILS_CORRECTED` — revision 2 changes that active ordinary-record field to the corrected synthetic details.
3. `PERSONAL_DETAILS_ERASED` — revision 3 sets the active `personal_details` field to SQL `NULL`.

Each transition appends a commitment to non-personal lifecycle metadata in the separate private ledger. The demonstration does not update or delete earlier ledger events, blocks, memberships, signatures, or commitments.

The test verifies each event's canonical payload and salted hash, ledger membership, Merkle proof against the persisted root, block hash, block-chain integrity, and both foundation and independent-witness signatures. It also compares the revision 1 persisted event, membership, block, and signature snapshots after later transitions and verification.

**Expected observations** are one shared opaque UUID across revisions 1–3, three lifecycle events and three appended commitments, corrected details after revision 2, SQL `NULL` after revision 3, unchanged revision 1 snapshots, and successful checks for all listed integrity and signature properties. These are expectations expressed by the test assertions, not output recorded by this documentation change.

**Previously recorded test output:** the earlier focused run covered this privacy lifecycle test together with `tests/ledger-prototype/databaseIsolation.test.js` and reported 2 suites, 25 passed, 0 failed, and 4 skipped. That recorded result is for the combined command; no separate result for the single-file command above is recorded here, and this documentation update did not rerun tests.

The same UUID intentionally makes the three ledger events linkable to one another. The commitment does not make the lifecycle anonymous. SQL `NULL` describes only the active ordinary record and does not guarantee removal from WAL files, backups, logs, crash artifacts, receipts, exports, or other historical copies.
