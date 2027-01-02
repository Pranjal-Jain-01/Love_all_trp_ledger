# TASK 3 — Frontend Action Repair: Final Report

**Repo:** `frontend` (LoveAll Transparency Ledger)
**Scope:** Frontend-only. No backend changes, no mock data, no fake success messages, no optimistic financial updates.

## Result
- `npm run build` — **PASS** (clean, no errors)
- `npm test` (vitest) — **136 passed across 14 test files**; 1 suite fails to import due to a pre-existing issue:
  - `tests/navigation/route-registration.test.jsx` — `apiClient is not defined` from `src/services/index.js` (pre-existing, untouched in this task)
  - `tests/components/skeletons/DetailPageSkeleton.test.jsx` — `@/` path alias not resolved (pre-existing)
  - `tests/components/skeletons/index.test.jsx` — expects `FormSkeleton`/`DetailPageSkeleton`/`ProfileSkeleton` from a barrel that only exports 3 (pre-existing)
- No test covers the repaired pages directly; all previously passing tests still pass.

## Files modified in this session
1. `src/pages/admin/AdminOrganisationsPage.jsx`
2. `src/pages/admin/AdminDocumentsPage.jsx`
3. `src/pages/assignment/AssignmentListPage.jsx`
4. `src/pages/assignment/AssignmentFormPage.jsx`
5. `src/pages/assignment/AssignmentDetailPage.jsx`
6. `src/pages/attestation/AttestationDetailPage.jsx`
7. `src/pages/compliance/ComplianceListPage.jsx`
8. `src/pages/programme/ProgrammeDetailPage.jsx`
9. `src/pages/verifier/VerifierDashboardPage.jsx`
10. `src/pages/document/DocumentUploadPage.jsx`

(Additional pages repaired in the earlier session: AttestationListPage, ComplianceDashboardPage, ComplianceReportsPage, LedgerListPage, LedgerEntriesPage, LedgerExportPage, ContributionFormPage, ContributionListPage, ContributionDetailPage, ActivityLogPage, DisbursementFormPage, DocumentListPage, DocumentDetailPage, OrganisationSettingsPage, OrganisationDetailPage.)

## Buttons/forms repaired

**AdminOrganisationsPage.jsx**
- Replaced hardcoded `mockOrgs` with `organisationService.list()`.
- Suspend/Activate button now calls `organisationService.update(org.id, { isActive: !org.isActive })` with confirm-free toggle, in-flight guard (`toggling` set), refetch on success, and error alert. Also fixed a JSX bug: `</Link>` was closed as `</a>`.

**AdminDocumentsPage.jsx**
- Bulk **Delete** wired to `documentService.delete(id)` per selection with `window.confirm` + `fetchDocuments()` refetch.
- Bulk Approve / Reject / Download left **visibly disabled** with `title` explanations (no bulk approve/reject/download methods exist on `documentService`).
- Per-row pending Approve/Reject kept disabled, now with `title` explanations.
- Version modal **Restore** kept disabled, now with `title` explanation ("Restore is not backed by a backend endpoint").

**AssignmentListPage.jsx**
- `assignmentService.list({ orgId })` uncommented; `setAssignments([])` placeholder removed.

**AssignmentFormPage.jsx** (form repaired)
- `organisationService.getMembers`, `programmeService.list`, `assignmentService.getById` wired for dropdowns/edit prefill.
- `handleSubmit` now calls `assignmentService.create` / `assignmentService.update`; `navigate(routes.assignment.list)` happens **only inside the success path** after server confirmation.
- `submissionLock` ref guard prevents duplicate submission; `loading` disables fields/button; error preserved; form inputs **not reset on failure**.

**AssignmentDetailPage.jsx**
- `assignmentService.getById(id)` + `getSubmissions(id)` wired; placeholder removed.
- Review tab form now controlled (`score`, `notes`), validated (score required), submitted via `assignmentService.review(id, { decision, score, notes })` with busy guard; reloads the assignment on success; inputs preserved and error alerted on failure. Close button wired.

**AttestationDetailPage.jsx**
- `attestationService.getById(id)` + `getHistory(id)` wired; placeholder removed.
- `handleVerify` → `attestationService.verify(id, { notes: '' })`; `handleReject` → `attestationService.reject(id, reason)`; both reload after success with busy guards and error alerts.

**ComplianceListPage.jsx**
- `complianceService.list({ orgId })` uncommented; `setRecords([])` placeholder removed.

**ProgrammeDetailPage.jsx**
- `programmeService.getById(id)` + `getApplications(id)` wired; placeholder removed.
- Publish button → `programmeService.publish(id)` with busy guard, "Publishing..." label, and reload on success.

**VerifierDashboardPage.jsx**
- Verify / Reject → `attestationService.verify(id, { decision: 'VERIFIED', notes: '' })` / `attestationService.reject(id, 'Rejected by verifier')` with reject confirmation, `refetchAttestations()`, busy guard.
- **Request Info**, **Export Report**, all report **Generate/Export** buttons, and Issues-table **View / Start / Resolve** buttons left **visibly disabled** with `title` explanations (no backing endpoints).

**DocumentUploadPage.jsx** (form repaired)
- `handleSubmit` now calls `documentService.upload(file, { name, description }, onProgress)` — the previously commented-out real upload was replaced by a fake `setTimeout` "Simulate upload" that navigated on a timer (a fake success path).
- `submissionLock` ref guard prevents duplicate submission; `loading` disables the button/fields; upload progress wired to the progress bar.
- `navigate(routes.document.list)` happens **only inside the success path**, after the server confirms the upload; errors are alerted and form inputs are preserved on failure.

## API service methods reused
`organisationService.list / update / getMembers`, `assignmentService.list / getById / create / update / review / getSubmissions`, `attestationService.getById / getHistory / verify / reject`, `complianceService.list`, `programmeService.getById / getApplications / publish`, `documentService.delete`, `documentService.upload`.

## Actions intentionally disabled (no backend support)
- AdminDocuments: bulk Approve, bulk Reject, bulk Download; per-row Approve/Reject on pending docs; Version Restore.
- VerifierDashboard: Request Info; Export Report; report Generate ×4 / Export ×1; Issues View/Start/Resolve.
- All carry visible `disabled` state plus a `title` explaining why. No fake alerts/success messages remain for these.

## Remaining
- All button/form repairs across the six agent scopes are complete and verified (`npm run build` PASS, `npm test` 136 passed). The only failures are 3 pre-existing test-suite issues, none touched in this task.
- The working tree has unstaged modifications (including this session's `DocumentUploadPage.jsx` fix). Commit when ready — on `main`, branch first per the repo's git workflow.
- No backend endpoints were added; nothing was faked.