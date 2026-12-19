# Implementation handoff report

**Date:** 2026-12-19  
**Project:** LoveAll TRP Ledger  
**Purpose:** Record the meeting-driven traceability work added in this pass and give the next model/teammate the exact remaining integration steps.

## Meeting context

The meeting notes make the donor’s core question the priority: **how was a contribution used?** The prototype needs to connect pooled funds to reported expenditure, programmes/activities, and supporting evidence, while being clear about what is merely reported and what has actually been independently verified.

The meeting also explicitly leaves these decisions open:

- How to explain pooled spending without claiming that a particular donor’s rupees paid for one exact purchase.
- Which evidence is sufficient for different types of expense, and who is qualified to review it.
- Which manual steps can realistically be automated through NGO/bank/purchase workflows.
- The accounting/legal definitions for general versus corpus contributions and the cited 85% example.
- Whether blockchain/cryptography adds value after a trustworthy workflow exists.

No legal/accounting rule or independent verification claim has been encoded here.

## Work added in this pass

To avoid overwriting Claude’s in-progress edits, the work is isolated in new files. Shared files—including the Prisma schema, app/router mounts, current public dashboard, and implementation tracker—were left unchanged.

### Existing shared-worktree context

The repository already had a large uncommitted Claude workset when this pass began: auth and organisation changes, new modules/routes/services, Prisma schema changes and migrations, seed changes, admin/field pages, and `IMPLEMENTATION_TRACKER.md`. Those changes were preserved and are not claimed as part of this pass. An earlier handoff also noted that password recovery currently logs reset tokens rather than sending email, while email verification backend routes are still missing; re-check those items against Claude’s latest changes before relying on the tracker.

### Backend expense traceability slice

- `backend/prisma/migrations/20261219150000_add_pool_expense_traceability/migration.sql`
  - Adds `pool_expenses`, linked to an organisation, shared fund pool, optional programme, reporting user, amount/currency, category, date, and simulation flag.
  - Adds `pool_expense_evidence`, linking an expense to an existing current `Document`.
  - Stores expense-to-pool links, **not** donor-to-purchase allocations.
- `backend/src/services/poolExpense.service.js`
  - Validates expense values and organisation/programme scope.
  - Defaults new expense rows to simulated.
  - Provides organisation-scoped listing, evidence linking, and a public aggregate/list response.
  - Public output excludes simulation rows, descriptions, evidence references, uploader identity, and file URLs.
  - Every public expense is explicitly labelled `NOT_INDEPENDENTLY_VERIFIED`. Evidence being attached is not treated as verification.
- `backend/src/controllers/poolExpense.controller.js`
- `backend/src/routes/poolExpense.routes.js`
  - Routes are ready to mount. Public read is unauthenticated; organisation listing, creation, and evidence linking require an authenticated organisation admin.
- `backend/tests/unit/poolExpense.service.test.js`
  - Covers input validation, organisation/programme scope, simulated-by-default behaviour, public-data sanitization, and verification labels.

### Public dashboard draft

- `frontend/src/services/public/pool-expense.service.js`
- `frontend/src/pages/public/PublicTraceabilityDashboard.jsx`
  - Presents expense totals by currency, category totals, evidence-pending counts, expense-to-pool/programme links, and separate public activity records.
  - Clearly states that pooled funds are not attributable to exact donor rupees.
  - Separates reported activity from expenses; it does not imply an activity was funded by a particular expense.

**Important:** The new page is not yet routed into the application, and the expense router is not yet mounted. The currently routed `PublicLedgerPage.jsx` remains unchanged and still contains hardcoded demo figures and audit/verification wording. Until the merge steps below are completed, the new traceability feature is not live and the old page should be treated as simulated demo content, not verified financial reporting.

## Integration steps for the next model

1. **Coordinate before editing shared files.** Confirm Claude has finished or released `backend/prisma/schema.prisma`, `backend/src/app.js`, `frontend/src/App.jsx`, and the public ledger page.
2. **Fix and validate the shared Prisma schema.** At inspection, `npx prisma validate` failed because `schema.prisma` contains a `seeder { ... }` block that Prisma 7.10.1 does not recognize. Resolve the intended seed configuration without losing Claude’s other schema changes.
3. **Add Prisma model declarations for the two new tables** in `backend/prisma/schema.prisma`, using the SQL table/column maps in the migration. Keep `documentId` text-compatible with the existing `Document` migration (`Document.id` is `TEXT` in SQL even though the current Prisma schema declares UUID); reconcile that existing schema/migration mismatch deliberately. The service currently uses parameterized raw SQL and does not depend on generated expense model methods.
4. **Mount the backend router** in `backend/src/app.js`:

   ```js
   const poolExpenseRoutes = require("./routes/poolExpense.routes");
   app.use("/api/pool-expenses", poolExpenseRoutes);
   ```

   This exposes:
   - `GET /api/pool-expenses/public`
   - `GET /api/pool-expenses`
   - `POST /api/pool-expenses`
   - `POST /api/pool-expenses/:id/evidence`

5. **Route the frontend dashboard** in `frontend/src/App.jsx`, importing `PublicTraceabilityDashboard` and using it for `/public-traceability` (or replacing the old hardcoded public ledger page after reviewing the design). Do not leave demo audit claims visible as real data.
6. **Add an organisation-admin expense entry workflow.** The API can create an expense and link an existing organisation document, but this pass does not add a finance form, document picker, or upload flow.
7. **Verify safely.** First apply the migration and run API checks against a disposable database. Do not run migrations or seed/reset commands against production. Then run Prisma validation/generation, route tests, and a browser smoke test.
8. **Update `IMPLEMENTATION_TRACKER.md`** after integration and actual verification; its current public ledger/API entries overstate completion for evidence-backed financial traceability.

## Data limitations and design boundaries

- Existing contributions have no currency column and are not linked to an organisation. This implementation therefore does **not** show received-fund totals, pool balances, or received-versus-spent reconciliation. Expense aggregates are kept separate by currency to avoid summing unlike currencies.
- Existing contribution allocations link contributions to pools, but no expense model previously linked a pool to spending. The new pool-level expense link addresses part of that gap without asserting donor-specific rupee tracing.
- Expense category is user-entered text; the data model does not encode statutory classifications.
- Evidence links reference existing `Document` records. The public API reveals only whether a document is linked and its count—not its file URL or reference.
- There is no independent verifier workflow, reviewer identity/credential validation, evidence acceptance policy, or audit attestation for expenses. Consequently, independent verification remains zero/not established.
- The `isSimulated` field defaults to `true`. Only intentionally non-simulated records appear publicly; a staff-entered record is still a report, not proof that an expense independently occurred.
- The pass adds no bank/POS/purchase import or other automation, no blockchain, and no general/corpus or 85% accounting calculation.

## Human/external follow-up required

1. Walk through one real NGO’s donation → pooling → allocation → purchase/payment → evidence retention → donor reporting workflow, including corrections/refunds and restricted funds.
2. Ask a qualified CA/legal professional to resolve general/corpus treatment, domestic/foreign source classifications, and any percentage calculation before implementing rules.
3. Agree with NGOs and a qualified independent reviewer on evidence types, privacy/redaction rules, review criteria, review responsibility, and what wording counts as “verified.”
4. Identify safe, consented transaction/purchase integrations and decide which steps can be automated without exposing donor, beneficiary, or vendor-sensitive data.
5. Reconsider blockchain only after the above workflow works and the records requiring tamper-evident anchoring are identified.

## Verification performed

- `cd backend && npm test -- --runTestsByPath tests/unit/poolExpense.service.test.js` — **passed, 12 tests**.
- `cd backend && npm test -- tests/unit` — **passed, 63 tests across 4 suites**.
- `cd frontend && npx oxlint src/pages/public/PublicTraceabilityDashboard.jsx src/services/public/pool-expense.service.js` — **passed**.
- `cd frontend && npm run build` — **passed**.
- Node syntax checks for the new backend service/controller/router — **passed**.
- Full `cd backend && npm test` — **not fully green**: 6 suites passed; `tests/integration/transferDatabase.test.js` had 3 failures after transaction-start timeouts and inconsistent transfer-balance expectations. The failure is in the existing database-backed transfer integration suite, not the new pool-expense unit tests.
- Full `cd frontend && npm run lint` — **not green** due to existing errors in untouched files: duplicate `Link` declaration in `OrganisationSettingsPage.jsx` and parse errors in `ContributionDetailPage.jsx` and `LedgerListPage.jsx` (plus existing warnings).
- `cd backend && npx prisma validate` — **blocked** by the unrecognized existing `seeder` block described above.
- No migration was applied and no seed/reset command was run in this pass.

## Files added

```text
backend/prisma/migrations/20261219150000_add_pool_expense_traceability/migration.sql
backend/src/controllers/poolExpense.controller.js
backend/src/routes/poolExpense.routes.js
backend/src/services/poolExpense.service.js
backend/tests/unit/poolExpense.service.test.js
frontend/src/pages/public/PublicTraceabilityDashboard.jsx
frontend/src/services/public/pool-expense.service.js
report.md
```

## Follow-up implementation: Platform Analytics reference

**Date:** 2026-12-19

`frontend/src/pages/admin/AdminAnalyticsPage.jsx` was reworked to match the supplied Platform Analytics HTML within the existing `PageLayout` and visual tokens. The page now includes the six overview cards, monthly contributions chart, financial summary, fund-pool distribution, programme activity, compliance overview, and recent-activity table.

- Date-range selector supports FY 2026–27, last 30 days, Q4 2026, and custom dates. The contribution chart and period totals filter to overlapping monthly sample buckets; partial months are not prorated.
- Refresh indicates that the static sample view was refreshed; Export Report downloads the currently displayed sample months and category totals as CSV.
- All dashboard values and event rows remain **simulated fixture data**. A visible notice states the page is not live, audited, or independently verified. Do not remove this disclosure while the page is fixture-backed.
- No analytics API was wired. Existing financial/compliance endpoints do not currently provide a single, clearly organisation-scoped analytics contract suitable for aggregating these cards. Before replacing the fixture, design and enforce server-side organisation scoping and role authorization for the required metrics.
- The existing page route was retained; `PageLayout` is now called with its supported props.

Verification for this follow-up:

- `cd frontend && npx oxlint src/pages/admin/AdminAnalyticsPage.jsx` — **passed**.
- `cd frontend && npm run build` — **passed**; Vite still reports the existing >500 kB bundled-JavaScript advisory.
- Browser/E2E verification was not performed. Live-data integration remains follow-up work.
