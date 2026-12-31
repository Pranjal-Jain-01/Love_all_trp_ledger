# Task 5: Safe simulated end-to-end demonstration

## Purpose and safety

This scenario describes a repeatable synthetic demonstration for the LoveAll Transparency Ledger. It uses invented IDs, partner names, and site labels only. It is not a payment, donation, beneficiary, or financial record. The fixture is read by tests; this guide does not instruct anyone to run a seed, migration, reset, or database write.

The test coverage has three different scopes and they must not be conflated:

- The new demo scenario tests run payment/allocation fixture checks and the actual transfer service against mocked Prisma records.
- The meal-record integration test runs the existing HTTP routes against temporary, isolated SQLite files created under the operating system temp directory and removed by the test helper.
- The signature and receipt tests use the same isolated SQLite test harness. The existing `transferDatabase.test.js` suite uses the configured Prisma client and is deliberately not part of the repeatable command below because its database target is not confirmed here.

No test in this demonstration writes to PostgreSQL, Neon, or the persistent prototype SQLite files.

## Model adaptations discovered

The suggested payment fields do not map one-for-one to the repository:

- There is no `Payment` Prisma model or payment endpoint. `PAY-DEMO-001` is represented by a simulated `Contribution` with `referenceCode: "PAY-DEMO-001"`, `totalAmount`, `source`, `purpose`, and `isSimulated`. `Contribution.source` and `Contribution.purpose` are strings; `SUCCESS` is not a stored status field. Payment recording and status are therefore **not implemented** in this demo.
- `FundingSourceType` contains `DOMESTIC_DONATION`, `CORPORATE_CSR`, and `FOREIGN_CONTRIBUTION`; it does not contain `DOMESTIC_INDIVIDUAL`. The contribution keeps the requested descriptive string `DOMESTIC_INDIVIDUAL`, while the transfer funding source uses the supported enum value `DOMESTIC_DONATION`.
- Pool allocations use `ContributionAllocation` records linked through `fundPoolId`. The fixture includes all five public pools; `OPERATIONS` is explicitly zero so the named pool set reconciles to the payment amount.
- `Partner` stores `id`, `name`, registration status, active state, and eligible purposes. It has no organisation-detail fields. Both fixture partner names are fictional.
- `Transfer` uses the supported `FundingPurpose` enum. `GENERAL` is not valid for transfer purpose, so the two domestic transfer cases use `FOOD`.
- Ordinary transfer creation intentionally writes `isSimulated: false` and does not accept a client simulation marker. Thus the transfer policy scenarios can be tested with fake data, but a released transfer created through that service is not a simulated transfer for public dashboard aggregation. Synthetic transfer rows can only be represented by trusted seed/test data, not by changing the public API input.
- Meal-record submissions are simulated by the prototype route. It creates every submitted event as pending, and approval requires stored evidence plus a supervisor decision. The fixture uses the existing simulated `MEAL001` job/QR registration and synthetic site labels. It does not provide arbitrary organisation or programme IDs because those fields are not part of this prototype route's submission contract; test authentication supplies synthetic worker/supervisor identities.

## Dataset overview

Reusable records live in `backend/tests/fixtures/demo-scenario.json`.

| Record | Fixture values |
|---|---|
| Contribution / requested payment | `PAY-DEMO-001`, INR 10,000.00, `isSimulated: true`, source string `DOMESTIC_INDIVIDUAL`, purpose string `GENERAL` |
| FOOD allocation | INR 4,000.00 |
| EDUCATION allocation | INR 3,000.00 |
| HEALTHCARE allocation | INR 2,000.00 |
| BIO_DIVERSITY allocation | INR 1,000.00 |
| OPERATIONS allocation | INR 0.00 |
| Eligible partner | `PARTNER-DEMO-001`, fictional, `VERIFIED`, active, eligible for FOOD |
| Pending partner | `PARTNER-DEMO-002`, fictional, `PENDING`, active, eligible for FOOD |
| Domestic fund source | `DOMESTIC_DONATION`, active, FOOD allowed, INR 10,000.00 available |
| Foreign fund source | `FOREIGN_CONTRIBUTION`, active, FOOD allowed, INR 10,000.00 available |
| `TRF-DEMO-001` | INR 4,000.00 to verified partner, expected RELEASED by service policy |
| `TRF-DEMO-002` | INR 2,000.00 to pending partner, expected REJECTED |
| `TRF-DEMO-003` | INR 1,000.00 from foreign source as onward transfer, expected REJECTED |
| `EVT-DEMO-001` | 50 meals, pending, synthetic site one |
| `EVT-DEMO-002` | 30 meals, approval test, synthetic site two |

The fixture amount arithmetic is exact: 4,000 + 3,000 + 2,000 + 1,000 + 0 = 10,000. No simulated disbursement schedule is included, so the fixture's expected disbursed dashboard total is zero unless a separate eligible simulated processed schedule and released simulated transfer are added in a future isolated test.

## Scenario results

Expected outcomes are listed before the recorded outcome in each row. “Actual” refers only to the named automated fixture/service/isolated test; no live backend or database execution is implied.

| Test ID | Input records | Action | Expected result | Actual result | Status |
|---|---|---|---|---|---|
| DEMO-01 | Simulated `Contribution` fixture `PAY-DEMO-001` | Validate payment-shaped record | Successful payment record with `SUCCESS` status | No Payment model, endpoint, or status exists. Fixture is a Contribution descriptor and is not persisted. | NOT IMPLEMENTED |
| DEMO-02 | Five fixture allocations | Validate pool values | FOOD 4,000; EDUCATION 3,000; HEALTHCARE 2,000; BIO_DIVERSITY 1,000; OPERATIONS 0 | Demo fixture test confirms all five values. | PASS (fixture test) |
| DEMO-03 | INR 10,000.00 contribution and allocations | Sum fixture allocations | Exact reconciliation to INR 10,000.00 | Demo fixture test confirms equality in integer cents. | PASS (fixture test) |
| DEMO-04 | `TRF-DEMO-001`, verified eligible partner | Call transfer service with mocked Prisma records | RELEASED and balance update attempted | Demo service test returns RELEASED; mocked Prisma only. Its persisted marker is false by service design. | PASS (service-level only) |
| DEMO-05 | `TRF-DEMO-002`, pending partner | Call transfer service with mocked Prisma records | REJECTED; no source-balance deduction | Demo service test observes REJECTED and no balance update. | PASS (service-level only) |
| DEMO-06 | `TRF-DEMO-003`, foreign contribution onward | Call transfer service with mocked Prisma records | REJECTED; no source-balance deduction | Demo service test observes the explicit foreign onward-transfer rejection and no balance update. | PASS (service-level only) |
| DEMO-07 | `EVT-DEMO-001` (50) and `EVT-DEMO-002` (30) | Submit both, before approval | Pending event does not contribute; aggregate is 0 meals | Isolated route test observes count 0 and totalMealsVerified 0 before approval. | PASS (isolated SQLite) |
| DEMO-08 | Same two meal events | Attach synthetic server evidence to EVT-DEMO-002 and approve it | Only the approved and committed event contributes: count 1, total 30 meals | Isolated route test observes count 1, total 30; pending event has no event or membership; approved event has one event and membership; prior events, memberships, and blocks remain unchanged; chain verifies. | PASS (isolated SQLite) |
| DEMO-09 | Ledger block with only one signer | Attempt finalisation without the co-signature | Finalisation rejected | Existing signature suite checks missing Foundation and missing Witness signatures both prevent finalisation. Event append/meal commitment itself does not require co-signatures. | NOT IMPLEMENTED for commitment; PASS for finalisation gate |
| DEMO-10 | Committed event and block | Change canonical event data or stored block hash | Hash/finality verification fails | Existing receipt E2E suite detects canonical event hash mismatch and changed block hash; it restores test data afterward. | PASS (isolated SQLite) |
| DEMO-11 | Valid event receipt proof | Run receipt verification | Authentic receipt verifies | Existing local test helper returns valid after event hash, Merkle proof, both signatures, and final block checks. No reusable production receipt verification API is implemented. | PASS (test-only verifier) |
| DEMO-12 | Modified event/receipt proof | Run receipt verification | Tampering is rejected | Existing local test helper returns invalid after canonical event tampering. The production receipt route is not tested as a receipt verifier and does not enforce all of these checks. | PASS (test-only verifier); production verification NOT IMPLEMENTED |

## Dashboard and ledger expectations

- The Task 4 frontend tests verify simulated labels, financial values, all five pools, zero values, independent API failures, malformed responses, and reconciliation using mocked API responses.
- The verified-meal route returns aggregate values only. Its query requires approved status, submission attribution, organisation attribution, non-null reviewer, explicit approved decision, and committed ledger state. The Task 5 isolated flow expects 30 meals after approving only `EVT-DEMO-002`.
- `TRF-DEMO-002` and `TRF-DEMO-003` are rejected before a balance update. They cannot be counted as released simulated transfers by the public totals query.
- `TRF-DEMO-001` passes the transfer service policy test but is marked non-simulated by the ordinary service. It does not qualify for public simulated disbursement totals. No dashboard total from the fixture was fetched from a backend database.
- Existing meal lifecycle tests compare event/membership/block snapshots through correction and erasure and check hashes and chain integrity. Existing privacy lifecycle tests check signatures in their separate privacy-demo data model. Those tests do not constitute the same-record Task 5 run.
- Public verified-meal aggregate responses contain counts and quantities only; tests assert they omit record-level data and event IDs.

## Ledger and receipt limitations

The hybrid prototype ledger stores meal/event data in one SQLite database and block/membership/signature data in a separate SQLite database. Its append path validates the meal approval decision and ledger commitment. Block finalisation requires both Foundation and Independent Witness signatures. Existing tests cover missing signatures, invalid signatures, event hashes, Merkle proofs, block hashes, and tampering.

There is no production receipt-verification endpoint. The existing `/api/prototype-ledger/receipt/:eventId` route generates an inclusion receipt whose `verified` flag is based on Merkle proof and block hash checks; it is not the full test-only verifier used by `endtoend.receipt.test.js`, and should not be treated as proof of field activity, spending, event canonical-data validity, or dual-signature finality. A production verification API and tests for all those claims remain unsupported.

## Repeatable commands

Run from `backend/`:

```powershell
npm test -- --runTestsByPath tests/unit/demoScenario.test.js tests/unit/transfer.service.test.js tests/unit/publicTransparencyTotals.test.js tests/unit/simulationMarkers.service.test.js tests/integration/mealRecords.authorization.test.js tests/ledger-prototype/signature.service.test.js tests/ledger-prototype/endtoend.receipt.test.js
```

The listed suites use mocked Prisma or isolated temporary SQLite test databases. Do not add `tests/integration/transferDatabase.test.js` to this command until its configured database target has been independently confirmed safe; that suite creates and deletes records through Prisma.

For the mocked dashboard suite, run from `frontend/`:

```powershell
npm test -- --reporter=dot
```

## Known limitations

1. Payment recording and `SUCCESS` status are not implemented; the fixture's payment-shaped record is only a simulated Contribution descriptor.
2. The ordinary transfer service cannot create a simulated transfer; it forces `isSimulated: false`. The successful transfer is policy-tested with mocks, not eligible for the simulated public disbursement aggregate.
3. Payment, partner, transfer, and allocation fixture records are not inserted into a database. Only field events run through isolated route tests.
4. No eligible disbursement schedule is in the fixture, so expected fixture disbursed total is zero.
5. Receipt verification is only demonstrated by test-local code. The production receipt route has narrower inclusion checks.
6. No live API, configured database, or browser session was exercised.

## Recorded validation

The targeted backend command above passed 7 suites and 112 tests. The dashboard command from `frontend/` passed 1 test file and 13 tests. The backend total combines the demo fixture/service checks, the isolated Task 5 meal route flow, and existing simulated totals, transfer, signature, and receipt suites; it is not a live database end-to-end run.
