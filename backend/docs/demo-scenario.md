# LoveAll Transparency Ledger demo scenario

This repeatable walkthrough uses fictional records and simulated money only. It demonstrates the current backend prototype; it does not record a real contribution, pay a partner, or verify real-world meal delivery.

## Scenario inputs and expected totals

The fixture is [`tests/fixtures/demo-scenario.json`](../tests/fixtures/demo-scenario.json). It defines one simulated contribution, `PAY-DEMO-001`, for **INR 10,000.00**. Its five allocations are:

| Fund pool | Allocation |
| --- | ---: |
| Food | INR 4,000.00 |
| Education | INR 3,000.00 |
| Healthcare | INR 2,000.00 |
| Biodiversity | INR 1,000.00 |
| Operations | INR 0.00 |
| **Total** | **INR 10,000.00** |

The allocations balance exactly to the contribution (checked using integer paise in `tests/unit/demoScenario.test.js`). The fixture alone is not a live dashboard transaction; `tests/integration/contributionDatabase.test.js` separately persists fixture-based contributions with test-specific reference codes in its guarded disposable database.

The transfer examples each start from their own fictional INR 10,000.00 source balance. The domestic transfer to the verified partner releases INR 4,000.00, leaving that source at **INR 6,000.00**. The pending-registration transfer for INR 2,000.00 is rejected and does not deduct funds. The foreign-contribution onward transfer for INR 1,000.00 is rejected and does not deduct funds, leaving its separate source at **INR 10,000.00**. Therefore this demo has **INR 4,000.00 released**, **INR 3,000.00 rejected**, and no single combined balance across those separate sources.

The field-event fixture submits two records: a **50 meal** event that stays pending and a **30 meal** event that receives supervisor approval after server-recorded evidence is attached. Before approval, verified impact is **0 records / 0 meals**. After approval, the prototype aggregate is **1 record / 30 meals**; the pending 50 meals are excluded. This is the expected verified-impact dashboard total for a fresh isolated demo run, not an organization-wide total.

For a fresh simulated financial aggregate containing only this contribution and its allocations, with the contribution persisted through the internal simulated test/demo path, the expected totals are **INR 10,000.00 received**, **INR 10,000.00 allocated**, and the allocation breakdown above. The simulated disbursed total is **INR 0.00**: the public aggregate includes only released transfers marked `isSimulated: true`, while the ordinary transfer service stores the fixture's successful INR 4,000.00 release as `isSimulated: false`. That INR 4,000.00 release remains a documented transfer outcome, but is excluded from simulated disbursements. These financial totals are derived from the aggregation filters; the public dashboard component tests mock the API, so these fixture totals have not been verified by a database-backed dashboard test.

## Walkthrough

1. Review the simulated contribution and allocation values in the fixture. Confirm the five allocations total INR 10,000.00.
2. Run the transfer examples: the verified domestic partner is released; the pending-registration partner is rejected; the foreign-contribution onward transfer is rejected. Rejected attempts leave balances unchanged.
3. Submit both fixture field events. Each starts pending and neither contributes to verified impact. Attach server-recorded evidence to the event intended for review, then have an active supervisor from the same organization approve it. It becomes an approved ledger commitment and contributes 30 meals. The other event remains pending.
4. For ledger receipts, use only simulated events. In `tests/integration/mealRecords.authorization.test.js`, the same approved fixture event, `EVT-DEMO-002` (30 meals), is submitted, approved by a supervisor, committed to the ledger, signed and finalised with test-only keys, then used to generate a receipt through GET and verify that API-generated receipt through POST. The test asserts the salted event commitment, Merkle inclusion proof, recomputed block hash, full previous-block chain, `FINAL` status, both signatures against trusted configured public keys, distinct signer key fingerprints, and matching receipt fields. Missing either co-signature and altered receipt/event data are rejected by receipt verification tests. `EVT-DEMO-001` (50 meals) remains pending and excluded from verified impact.

## What is implemented and tested

- Fixture simulation markers and exact allocation reconciliation: `tests/unit/demoScenario.test.js`.
- Transfer release and rejection rules, including pending partner registration and prohibited foreign-contribution onward transfers: `tests/unit/demoScenario.test.js` and `tests/integration/transferDatabase.test.js`.
- Pending meal submission, evidence-gated approval, supervisor authorization, and verified aggregate totals: `tests/integration/mealRecords.authorization.test.js` and `tests/integration/mealEvidence.upload.test.js`.
- Finalisation requires both Foundation and Independent Witness signatures over the same block hash. Missing either signature prevents finalisation: `tests/ledger-prototype/signature.service.test.js`.
- Receipt API verification, including signatures, missing co-signatures, invalid Merkle proofs, broken chains, non-final blocks, and altered receipt/event data: `tests/ledger-prototype/receiptVerification.api.test.js`. `tests/ledger-prototype/endtoend.receipt.test.js` separately uses a test-local receipt verifier for its event and block-hash tampering walkthrough.
- Coverage is split across mocked unit tests, isolated SQLite/API tests, and guarded PostgreSQL integration tests. The isolated SQLite field-event integration test carries `EVT-DEMO-002` (30 meals) continuously from submission and supervisor approval through commitment, signed block finalisation, receipt generation, and API verification. `EVT-DEMO-001` (50 meals) remains pending and excluded from verified impact.
- SQLite integration coverage creates marked disposable directories under the OS temp directory and removes only the directory it created. Both `tests/integration/contributionDatabase.test.js` and `tests/integration/transferDatabase.test.js` require `TASK5_TEST_DATABASE_URL` to explicitly name a loopback database matching `loveall_task5_test...`; the guard rejects remote and Neon hosts. These integration suites use test-specific database records (the contribution suite uses fixture values with unique test references); the transfer suite does not necessarily use the exact fixture transfer records. Never point them at Neon, production, or a persistent development database.

## Limits to show during the demo

- The contribution/allocation fixture is not by itself an integrated live donation and allocation dashboard. The contribution database test separately persists fixture values using test-specific records. The transfer service's ordinary records do not accept a synthetic marker; the unit test confirms a release is stored with `isSimulated: false`. Use the fixture label and demo context to identify it as simulated.
- The field verified-impact endpoint is a prototype aggregate of approved, attributed, ledger-committed meal records. It returns totals only; it does not prove that meals were served in the real world.
- Receipt verification fails when either trusted co-signature is missing or invalid, signer fingerprints match, receipt fields or event data are altered, the Merkle proof or block hash is invalid, the chain is broken, or the block is not final. It uses trusted configured public keys rather than keys supplied by the receipt.
- The continuous fixture-to-receipt path is exercised by `tests/integration/mealRecords.authorization.test.js` using isolated SQLite databases and test-only signing keys. It verifies the simulated `EVT-DEMO-002` event through submission, supervisor approval, event commitment, block signing and finalisation, receipt GET, and receipt verification POST. This test workflow does not represent production payment processing or deployment. `EVT-DEMO-001` remains pending and is excluded from verified impact.
- Signer keys and data are local prototype artifacts. A valid proof or simulated signature does not establish real payment, real partner delivery, legal non-repudiation, or production ledger finality.

## Relevant test commands

Run from `backend`:

```powershell
npm test -- --runTestsByPath tests/unit/demoScenario.test.js tests/integration/mealRecords.authorization.test.js tests/integration/mealEvidence.upload.test.js tests/ledger-prototype/endtoend.receipt.test.js tests/ledger-prototype/signature.service.test.js
```

The command above covers the unit, isolated SQLite, and signature tests. Run the receipt API test and the two PostgreSQL suites with:

```powershell
npm test -- --runTestsByPath tests/ledger-prototype/receiptVerification.api.test.js tests/integration/contributionDatabase.test.js tests/integration/transferDatabase.test.js
```

The PostgreSQL contribution and transfer suites are safe to run only against a separately prepared, disposable local test database. Follow [`tests/README.md`](../tests/README.md); do not substitute the normal `DATABASE_URL`. Without an explicitly configured safe `TASK5_TEST_DATABASE_URL`, both suites are skipped. The PostgreSQL suites create and clean up their own test records; they do not run the exact fixture transfer scenarios as one end-to-end flow.
