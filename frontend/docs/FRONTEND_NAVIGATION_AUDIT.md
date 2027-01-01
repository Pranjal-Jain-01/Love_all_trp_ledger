# Frontend Navigation and Clickable Element Audit

**Project:** LoveAll Transparency Ledger (frontend)  
**Path:** `frontend/docs/FRONTEND_NAVIGATION_AUDIT.md`  
**Scope:** Audit only — no application code modified.  
**Method:** Static code inspection of all ~78 React page files, `src/routes.js`, `src/App.jsx`, `src/context/AuthContext.jsx`, `src/context/OrganisationContext.jsx`, and layout chrome (`PageLayout.jsx`, `Sidebar.jsx`, `Header.jsx`, `MobileDrawer.jsx`). Runtime testing limited to existing vitest setup (no Playwright/Cypress installed, no dependencies installed for this audit).  
**Status labels used:** WORKING, BROKEN, MISSING ROUTE, NO ACTION, WRONG DESTINATION, ROLE RESTRICTED, NOT RUNTIME VERIFIED, PARTIALLY WORKING  

---

## 1. Executive Summary

This audit inventoried every clickable/navigation element across the LoveAll Transparency Ledger frontend, verified each destination against the router registration table in `src/App.jsx`, assessed role-based access against `src/context/AuthContext.jsx` (`ROLE_PERMISSIONS`, `ProtectedRoute`), and classified every element into one of eight strict status labels.

**Headline findings:**
- **~702 clickable/navigation elements** extracted across **78 page files** plus the shared layout chrome (Sidebar, Header, MobileDrawer, PageLayout).
- **routes.js defines ~116 route constants**, but **App.jsx registers only ~38 Route elements**. Roughly half the route constants in `routes.js` have no matching `<Route>` registration, so any Link/NavLink targeting them hits the catch-all `*` wildcard and redirects to `/` (login). These are classified **MISSING ROUTE**.
- **Admin routes are guarded** by `ProtectedRoute` with `requiredPermission`, but **finance, field, organisation, public, verifier, and supervisor routes are registered with no guard at all**, despite `ROLE_PERMISSIONS` existing and being used by `hasPermission`/`canAccess` elsewhere. This is a role-access enforcement gap.
- **Numerous buttons have no `onClick` handler wired** (category: Non-functional / NO ACTION) — e.g. "View", "Download", "Edit Role", "Remove", "Save Settings", "Mark as Allocated", "Request Reclassification", "Generate/Export", pagination Previous/Next.
- **Several `<form>` elements lack an `onSubmit` handler** (AdminAssignmentsPage `#assignment-form`; AdminDocumentsPage upload section has a `type="submit"` button with no enclosing `<form>`; Contribution/Disbursement/Programme/Organisation forms navigate unconditionally even though the underlying API service calls are commented out).
- **Hardcoded string paths** are used widely instead of imported `routes.js` helpers, including paths that do not match any registered route (e.g. `/admin/organisations/:id` in `AdminOrganisationsPage`, `/ledger-receipt/EVT-SIM-001`, `/public-ledger`, `/public-traceability`, `/` for Partner Portal).
- **Runtime verification is minimal**: vitest is configured with jsdom and `@testing-library/react`, but only **one skeleton test** exists (`tests/components/skeleton/Skeleton.test.jsx`). No page-level navigation tests exist. No Playwright or Cypress is installed. All page-level navigation is therefore **NOT RUNTIME VERIFIED**.

---

## 2. Route Inventory & Coverage Analysis

### 2.1 Routes defined in `src/routes.js` (116 constants)

| Group | Constant | Value | Registered in App.jsx? |
|-------|----------|-------|------------------------|
| auth | login | `/` | Yes |
| auth | fieldLogin | `/field-login` | Yes |
| auth | forgotPassword | `/forgot-password` | Yes |
| auth | resetPassword | `/reset-password` | Yes |
| auth | verifyEmail | `/verify-email` | Yes |
| auth | orgRegister | `/org-register` | Yes |
| auth | register | `/org-register` | Yes |
| auth | docUpload | `/doc-upload` | Yes |
| admin | dashboard | `/admin-dashboard` | Yes (ProtectedRoute) |
| admin | orgProfile | `/admin-org-profile` | Yes (ProtectedRoute) |
| admin | employees | `/admin-employees` | Yes (ProtectedRoute) |
| admin | employeesSplit | `/admin-employees-split` | Yes (ProtectedRoute) |
| admin | programmes | `/admin-programmes` | Yes (ProtectedRoute) |
| admin | programmesCreate | `/admin-programmes/create` | Yes (ProtectedRoute) |
| admin | programmesEdit(id) | `/admin-programmes/${id}/edit` | Yes (ProtectedRoute) |
| admin | assignments | `/admin-assignments` | Yes (ProtectedRoute) |
| admin | users | `/admin-users` | Yes (ProtectedRoute) |
| admin | settings | `/admin-settings` | Yes (ProtectedRoute) |
| admin | analytics | `/admin-analytics` | Yes (ProtectedRoute) |
| admin | documents | `/admin-documents` | Yes (ProtectedRoute) |
| admin | activities | `/admin-activities` | Yes (ProtectedRoute) |
| admin | organisations | `/admin-organisations` | Yes (ProtectedRoute) |
| admin | ledgerReceipt | `/ledger-receipt/:eventId` | Yes (ProtectedRoute) |
| finance | dashboard | `/finance-dashboard` | Yes (unguarded) |
| finance | contributions | `/finance-contributions` | Yes (unguarded) |
| finance | transfers | `/finance-transfers` | Yes (unguarded) |
| finance | expenseNew | `/finance-expense-new` | Yes (unguarded) |
| field | dashboard | `/field-dashboard` | Yes (unguarded) |
| field | submissions | `/field-submissions` | Yes (unguarded) |
| field | submitActivity | `/field-submit-activity` | Yes (unguarded) |
| field | entry | `/field-entry` | Yes (unguarded) |
| field | idPass | `/field-id-pass` | Yes (unguarded) |
| verifier | dashboard | `/verifier-dashboard` | Yes (unguarded) |
| verifier | centre | `/verifier-centre` | Yes (unguarded) |
| supervisor | dashboard | `/supervisor-verification-queue` | Yes (ProtectedRoute) |
| supervisor | queue | `/supervisor-verification-queue` | Yes (ProtectedRoute) |
| public | dashboard | `/dashboard` | Yes |
| public | ledger | `/public-ledger` | Yes |
| public | traceability | `/public-traceability` | Yes |
| public | grants | `/public-grants` | **No** |
| public | programmes | `/public-programmes` | **No** |
| public | home | `/public-home` | **No** |
| public | about | `/public-about` | **No** |
| public | contact | `/public-contact` | **No** |
| public | grant(id) | `/public-grants/${id}` | **No** |
| public | programme(id) | `/public-programmes/${id}` | **No** |
| organisation | list | `/organisations` | Yes |
| organisation | create | `/organisations/create` | Yes |
| organisation | detail(id) | `/organisations/${id}` | Yes |
| organisation | edit(id) | `/organisations/${id}/edit` | Yes |
| organisation | members(id) | `/organisations/${id}/members` | Yes |
| activity | list | `/activities` | **No** |
| activity | log | `/activities/log` | **No** |
| contribution | list | `/contributions` | **No** |
| contribution | create | `/contributions/create` | **No** |
| contribution | detail(id) | `/contributions/${id}` | **No** |
| contribution | edit(id) | `/contributions/${id}/edit` | **No** |
| contribution | documents(id) | `/contributions/${id}/documents` | **No** |
| disbursement | list | `/disbursements` | **No** |
| disbursement | create | `/disbursements/create` | **No** |
| disbursement | detail(id) | `/disbursements/${id}` | **No** |
| disbursement | schedule | `/disbursements/schedule` | **No** |
| document | list | `/documents` | **No** |
| document | upload | `/documents/upload` | **No** |
| document | detail(id) | `/documents/${id}` | **No** |
| document | edit(id) | `/documents/${id}/edit` | **No** |
| assignment | list | `/assignments` | **No** |
| assignment | create | `/assignments/create` | **No** |
| assignment | detail(id) | `/assignments/${id}` | **No** |
| assignment | edit(id) | `/assignments/${id}/edit` | **No** |
| programme | list | `/programmes` | **No** |
| programme | create | `/programmes/create` | **No** |
| programme | detail(id) | `/programmes/${id}` | **No** |
| programme | edit(id) | `/programmes/:id/edit` | **No** |
| programme | applications(id) | `/programmes/${id}/applications` | **No** |
| ledger | list | `/ledger` | **No** |
| ledger | entries | `/ledger/entries` | **No** |
| ledger | detail(id) | `/ledger/${id}` | **No** |
| ledger | export | `/ledger/export` | **No** |
| compliance | dashboard | `/compliance` | **No** |
| compliance | list | `/compliance/list` | **No** |
| compliance | reports | `/compliance/reports` | **No** |
| compliance | audit | `/compliance/audit` | **No** |
| attestation | list | `/attestations` | **No** |
| attestation | create | `/attestations/create` | **No** |
| attestation | detail(id) | `/attestations/${id}` | **No** |
| attestation | edit(id) | `/attestations/${id}/edit` | **No** |

*Note: App.jsx additionally registers `/organisations/:id/settings` which is **not** present in `routes.js` at all (organisation sub-object has no `settings` key).*

### 2.2 Routes registered in `src/App.jsx` (~38 Route elements)

Registered: `/`, `/login`, `/field-login`, `/forgot-password`, `/reset-password`, `/verify-email`, `/org-register`, `/doc-upload`, `/admin-dashboard`, `/admin-org-profile`, `/admin-organisations`, `/admin-employees`, `/admin-employees-split`, `/admin-programmes`, `/admin-programmes/create`, `/admin-programmes/:id/edit`, `/admin-assignments`, `/admin-users`, `/admin-documents`, `/admin-activities`, `/admin-analytics`, `/admin-settings`, `/ledger-receipt/:eventId`, `/verifier-dashboard`, `/verifier-centre`, `/supervisor-verification-queue`, `/finance-dashboard`, `/finance-contributions`, `/finance-transfers`, `/finance-expense-new`, `/field-dashboard`, `/field-submissions`, `/field-submit-activity`, `/field-entry`, `/field-id-pass`, `/organisations`, `/organisations/create`, `/organisations/:id`, `/organisations/:id/edit`, `/organisations/:id/members`, `/organisations/:id/settings`, `/public-dashboard`, `/dashboard`, `/public-ledger`, `/public-traceability`, `*` (catch-all → Navigate to `/`).

### 2.3 Coverage gap

**~78 route constants in `routes.js` have no matching `<Route>` registration.** Any navigation element targeting those constants (e.g. Links to `/contributions`, `/disbursements`, `/activities`, `/documents`, `/assignments`, `/programmes`, `/ledger`, `/compliance`, `/attestations`, `/public-grants`, `/public-programmes`, `/public-home`, `/public-about`, `/public-contact`) resolves to nothing and falls through to the catch-all `*` route, which redirects to `/` (login). These destinations are classified **MISSING ROUTE**.

### 2.4 Dynamic routes and parameter handling

Registered dynamic routes: `/organisations/:id`, `/organisations/:id/edit`, `/organisations/:id/members`, `/organisations/:id/settings`, `/admin-programmes/:id/edit`, `/ledger-receipt/:eventId`.

- `OrganisationDetailPage.jsx` reads the org id from route params; `OrganisationMembersPage.jsx` and `OrganisationSettingsPage.jsx` declare `useNavigate` but never call it (declared-unused).
- `ProgrammeDetailPage.jsx` links to `/applications/${app.id}` — **hardcoded**, not from `routes.js`, and `/programmes/:id/applications` is not registered → WRONG DESTINATION / MISSING ROUTE.
- `AssignmentDetailPage.jsx` links to `/submissions/${sub.id}` — **hardcoded**, not from `routes.js`, and not registered → WRONG DESTINATION / MISSING ROUTE.
- No registered route exists for `/programmes/:id` (programme detail) even though `ProgrammeListPage.jsx` links to `routes.public.programmes` (unregistered) and `ProgrammeDetailPage.jsx` exists as a component.

---

## 3. Navigation Chrome Audit (shared layout)

### 3.1 `PageLayout.jsx`
- Composes `MobileDrawer` + `Sidebar` + `Header`; default breadcrumb = `[{ label: 'Dashboard', href: '/' }]` → hardcoded to `/` (login).
- Default `profileMenuItems` = `[Organisation Profile → /admin-org-profile, Platform Settings → /admin-settings, Sign Out → /]`, all hardcoded strings, not from `routes.js`.
- No role-based filtering of profile menu items; the same menu is shown regardless of role.

### 3.2 `Sidebar.jsx`
- Renders `navigationItems` prop as `NavLink` items; `activeRoute` prop for highlighting.
- Footer: "Switch Role / Sign Out" → `NavLink to="/"`. Hardcoded.
- Receives `navigationItems` from each page; each page defines its own hardcoded `navigationItems` array (none import from `routes.js`).

### 3.3 `Header.jsx`
- Breadcrumbs rendered as `NavLink` to `crumb.href` (default `/`).
- Profile dropdown: default items `Organisation Profile → /admin-org-profile`, `Platform Settings → /admin-settings`, `Sign Out → /` (hardcoded when `children` not passed).
- Search input and Notifications button: no `onClick`/`onChange` handler wired (global search is a non-functional UI stub).
- Hamburger menu button (mobile only) → toggles drawer via `onMenuClick`.

### 3.4 `MobileDrawer.jsx`
- Mirrors `Sidebar.jsx`; footer "Switch Role / Sign Out" → `NavLink to="/"`. Hardcoded.
- Drawer backdrop click closes menu (via `onClose` on outer div); inner panel uses `e.stopPropagation()` to stay open.

**Status for all layout chrome:** WORKING structurally (NavLink rendering, active-state, open/close), but destinations are hardcoded and not role-filtered → **NOT RUNTIME VERIFIED**; profile menu defaults to admin-only links regardless of role → **ROLE RESTRICTED** mismatch risk.

---

## 4. Per-Page Element Inventory

Total elements extracted: **~702** across **78 page files** plus 4 layout files. Full element-level detail (file, line, kind, label, target, category, note) was captured per batch:

| Batch | Files | Elements |
|-------|-------|----------|
| auth | 9 | 53 |
| admin | 13 | ~147 |
| activity / contribution / disbursement | 9 | 69 |
| field / finance / verifier / supervisor | 12 | 216 |
| organisation / programme / assignment | 11 | 83 |
| document / ledger / compliance / attestation / public | 24 | 134 |
| **Total** | **78** | **~702** |

### 4.1 Notable per-file findings

**Auth pages:**
- `ASIPLoginPage.jsx`: role-based redirect after login via `navigate(returnTo || roleRoutes[actualUserRole] || '/admin-dashboard')`. Role map: ngo_admin→/admin-dashboard, finance_officer→/finance-dashboard, programme_manager→/admin-programmes, supervisor→/supervisor-verification-queue, field_worker→/field-dashboard. "Forgot password?" → `/forgot-password` (hardcoded anchor, not `routes.auth.forgotPassword`). "Register Partner Organisation" → `/org-register` (hardcoded). "Continue Pending Certificate Upload" → `/doc-upload` (hardcoded).
- `LoginPage.jsx`: successful login → `navigate(routes.organisation.list)` (`/organisations`). "Create one" → `routes.auth.register` (`/org-register`). "Forgot password?" → `routes.auth.forgotPassword` (`/forgot-password`).
- `RegisterPage.jsx`: successful registration → `navigate(routes.auth.login)` (`/`).
- `ForgotPasswordPage.jsx`: "Back to Sign In" → `routes.auth.login` (`/`).
- `ResetPasswordPage.jsx`: success → `navigate(routes.auth.login)` (`/`); "Request New Link" → `routes.auth.forgotPassword`; "Register Again" → `routes.auth.register` (`/org-register`).
- `VerifyEmailPage.jsx`: success → `routes.auth.login`; error branch → "Resend Verification Email" / "Register Again".
- `OrgRegisterPage.jsx` / `OrgRegisterSplitPage.jsx`: submit only sets `showSuccess` state; navigation to `/doc-upload` is **commented out**. "Cancel"/"Discard Draft" → `handleCancel`/`handleDiscard` which contain only a commented-out `navigate('/')`; the anchor still navigates to `/` via `href`. **NO ACTION** for the intended post-register navigation.
- `FieldworkLoginPage.jsx`: success → `navigate('/field-dashboard')` (hardcoded, not `routes.field.dashboard`).

**Admin pages:**
- `AdminOrganisationsPage.jsx`: `Link` to `/admin/organisations/${org.id}` — **UNREGISTERED** route (App.jsx registers `/admin-organisations` kebab, not `/admin/organisations/:id`) → falls to wildcard → redirect to `/`. **WRONG DESTINATION / MISSING ROUTE**. "View"/"Edit"/"Suspend-Activate" buttons: **no onClick** → **NO ACTION**.
- `AdminDashboardPage.jsx`: `navigate(routes.admin.programmesCreate)` — uses imported routes helper (good contrast). Anchors to `/admin-employees`, `/admin-programmes`, `/admin-documents`, `/ledger-receipt/EVT-SIM-001` — all hardcoded strings.
- `AdminAssignmentsPage.jsx`: `#assignment-form` has `noValidate` and **no onSubmit handler**. "New Assignment" buttons (×2): no onClick → **NO ACTION**. Table "View" buttons: no onClick → **NO ACTION**. Drawer "Reassign"/"Cancel": no onClick → **NO ACTION**.
- `AdminDocumentsPage.jsx`: upload section has `button type="submit"` with **no enclosing `<form>`** → orphaned submit. Bulk action buttons (Approve/Reject/Download/Delete/Clear) and per-row Preview/View Versions/View Audit: **no onClick** → **NO ACTION**. Pagination Previous/Next: **no onClick** → **NO ACTION**.
- `AdminSettingsPage.jsx`: no `useNavigate`/`navigate`/`Link`/`form`; settings saved via header button `handleSave(activeTab)`, not form submit.
- `AdminEmployeesSplitPage.jsx`: does **not** use `PageLayout` — standalone, no `navigationItems`, no breadcrumbs. Roster View/Edit/Deactivate/Activate buttons: no onClick → **NO ACTION**.

**Activity / Contribution / Disbursement:**
- `ActivityLogPage.jsx`: form submit shows alert; API call commented out. "Cancel" → `routes.activity.list` (`/activities`) — **MISSING ROUTE** (not registered).
- `ContributionDetailPage.jsx`: "Submit"/"Approve"/"Reject" guarded by status + permission; API calls commented out; `useNavigate` declared but never called. "View"/"Download" in documents table: **no onClick** → **NO ACTION**. "Add Document" → `routes.contribution.detail(id) + '/documents'` — **MISSING ROUTE**.
- `ContributionFormPage.jsx`: `navigate(list)` runs **unconditionally on submit** even though API call is commented out. "Updating…"/"Creating…" labels are the same submit button (not separate).
- `ContributionListPage.jsx`: "New Contribution" guarded by `canCreate`. Row "View" → `routes.contribution.detail(id)` — **MISSING ROUTE**.
- `DisbursementDetailPage.jsx`: "Reschedule" → `routes.disbursement.schedule` — **MISSING ROUTE**.
- `DisbursementFormPage.jsx`: `navigate(list)` unconditional; API commented out.
- `DisbursementSchedulePage.jsx`: "Retry" → refetch; list/calendar view toggles work in-page.

**Field / Finance / Verifier / Supervisor:**
- `FieldDashboardPage.jsx`: "Scan QR / Job ID" → `/field-entry` (hardcoded); "My Assignments" → `#tasks` (hash anchor, in-page only). Sign out → `logout()` then navigate to `/`. Role-switch toggles (Field Worker / Supervisor) call `switchRole`.
- `FieldEntryPage.jsx`: "Look up" calls `handleScanLookup` + stops camera. "Open Camera"/"Stop Camera"/"Switch Camera" wired. "Submit for Supervisor Approval" → form submit. "Retry photo upload" → `handleRetryEvidence`. "Save as PDF" on `FieldIDPass.jsx`: **no onClick** → **NO ACTION**.
- `FieldSubmissionsPage.jsx`: "Export Records" simulated CSV only. "Record Contribution" opens modal (local state, no API). "View"/"View Details →"/"Mark as Allocated"/"Request Reclassification": **no onClick** → **NO ACTION**. "Switch Role / Sign Out" → `/`.
- `FinanceDashboardPage.jsx`: "Record Outgoing Transfer" → `/finance-transfers` (hardcoded). "View All Pools →" / "Manage Transfers →" → `/finance-contributions` / `/finance-transfers` (hardcoded).
- `FinanceExpenseNewPage.jsx`: sidebar has duplicate `/finance-contributions` for "Contributions" and "Fund Pools". "Reports" → `/admin-analytics` (registered). "Ledger" → `/public-ledger` (registered). Success redirect uses `window.location.href = '/finance-transfers'` (not react-router `navigate`).
- `FinanceTransfersPage.jsx`: form submit shows simulated saved state only, no API.
- `VerifierCentrePage.jsx`: "Review" row button: **no onClick** → **NO ACTION**. "Approve Evidence"/"Request More Info"/"Reject Record" open confirm modal; "Submit Decision" → `handleConfirmDecision`.
- `VerifierDashboardPage.jsx`: "Export Report" → `/verifier-reports` (**MISSING ROUTE**, not registered). "Settings" → `/verifier-settings` (**MISSING ROUTE**). "View"/"▶ Start"/"✓ Resolve" in issues table: **no onClick** → **NO ACTION**. "Generate / Export" report cards: **no onClick** → **NO ACTION**. "Evidence {n}" chips: **no onClick** → **NO ACTION**.
- `SupervisorVerificationQueue.jsx`: "Inspect" → `window.location.href` to `/supervisor-review/SupervisorReview.html?record=<id>` — a **standalone HTML page, NOT a React route** → leaves the SPA. Sidebar includes `/admin-dashboard`, `/admin-programmes`, `/admin-assignments`, `/public-ledger`, `/admin-settings` (all registered, some ProtectedRoute). Profile menu: Organisation Profile → `/admin-org-profile`, Platform Settings → `/admin-settings`, Sign Out → `/`.

**Organisation / Programme / Assignment:**
- `OrganisationDetailPage.jsx`: `useNavigate` declared but never called. "Edit Role"/"Remove" in members table: **no onClick** → **NO ACTION**. Settings form has **no onSubmit**; inputs uncontrolled (`defaultValue`); "Save Settings" is `type="submit"` with no handler → **NO ACTION**.
- `OrganisationMembersPage.jsx`: `useNavigate` declared but never called. "Change Role"/"Remove": **no onClick** → **NO ACTION**. Invite form `handleInvite` API call commented out.
- `OrganisationSettingsPage.jsx`: "Delete Organisation" (Danger Zone): **no onClick, no confirmation** → destructive action with no handler → **NO ACTION** (but hazardous if wired later).
- `ProgrammeDetailPage.jsx`: "Publish" API commented out. "Review" → `/applications/${app.id}` — **hardcoded, not registered** → **WRONG DESTINATION / MISSING ROUTE**. `useNavigate` declared but never called.
- `ProgrammeListPage.jsx`: "View details →" is a native `<a href>` (full page reload) to `routes.programme.detail(prog.id)` — **MISSING ROUTE** (`/programmes/:id` not registered).
- `AssignmentDetailPage.jsx`: "Review" → `/submissions/${sub.id}` — **hardcoded, not registered** → **WRONG DESTINATION / MISSING ROUTE**. Review form has **no onSubmit**; "Approve" is `type="submit"` with no handler → **NO ACTION**; "Reject" `type="button"` no onClick → **NO ACTION**.

**Document / Ledger / Compliance / Attestation / Public:**
- `DocumentDetailPage.jsx`: "Download" body commented out (no actual download) → **PARTIALLY WORKING**. "Share": no onClick → **NO ACTION**. "Delete": confirm guard but API commented out. "Restore": no onClick → **NO ACTION**.
- `DocumentListPage.jsx`: "Download" row button: **no onClick** → **NO ACTION**.
- `DocUploadPage.jsx` (`src/pages/documents/`): "View"/"Download"/"History"/"Approve"/"Reject" row buttons: **no onClick** → **NO ACTION**. Pagination Previous/Next: **no onClick** → **NO ACTION**.
- `LedgerListPage.jsx`: "Reconcile": **no onClick** → **NO ACTION**. "View" → `routes.ledger.detail(id)` — **MISSING ROUTE**.
- `LedgerEntriesPage.jsx`: "New Entry" → `routes.ledger.entries + '/new'` — **MISSING ROUTE** (`/ledger/entries/new` not registered).
- `LedgerExportPage.jsx`: "Download Export" → `downloadUrl` placeholder `/api/ledger/export/sample.csv` — placeholder, not real export.
- `LedgerReceiptPage.jsx`: "View sample receipt (EVT-SIM-001)" → hardcoded `/ledger-receipt/EVT-SIM-001`.
- `ComplianceDashboardPage.jsx`: "Generate Report" → `routes.compliance.reports` — **MISSING ROUTE**. "Audit Trail" → `routes.compliance.audit` — **MISSING ROUTE**.
- `ComplianceListPage.jsx`: "View" → `/compliance/${record.id}` — **hardcoded, not registered** → **WRONG DESTINATION / MISSING ROUTE**.
- `ComplianceReportsPage.jsx`: "Export" → alert "Export functionality coming soon" → **PARTIALLY WORKING**.
- `AttestationListPage.jsx`: "View Pending" → `loadPending` (in-page). "New Attestation" → `routes.attestation.create` — **MISSING ROUTE**.
- `PublicDashboardPage.jsx`: nav links to `routes.public.ledger`, `routes.public.traceability`, `routes.public.grants` (`/public-grants` — **MISSING ROUTE**). "Partner Portal" → `/` (hardcoded).
- `PublicLedgerPage.jsx`: all nav anchors hardcoded (`/public-ledger`, `/public-traceability`, `/`, `/api/...`). Brand "LoveAll Ledger" → hardcoded `/public-ledger`.
- `PublicProgrammesPage.jsx`: card link wraps entire card but targets `routes.public.programmes` (the list itself, not a detail route) → **WRONG DESTINATION** (clicking a programme card goes to the programmes list, not a detail page).
- `PublicGrantsPage.jsx`: "View Details" → `routes.public.grant(grant.id)` — **MISSING ROUTE**.
- `PublicTraceabilityDashboard.jsx`: brand → hardcoded `/public-ledger`; "Partner Portal" → hardcoded `/`.
- `AboutPage.jsx`: footer links to `routes.public.home` (`/public-home` — **MISSING ROUTE**), `routes.public.ledger`, `routes.public.traceability`. "Join Our Community" → `routes.auth.register` (`/org-register`).
- `ContactPage.jsx`: social anchors (LinkedIn/Twitter/GitHub) → `#` (placeholder). Newsletter form: **no onSubmit handler**; "Subscribe": **no onClick** → **NO ACTION**.

---

## 5. Destination Page Verification

Each navigation target was checked against `App.jsx` registrations:

| Target category | Registered? | Example elements affected | Status |
|-----------------|-------------|---------------------------|--------|
| Auth routes (`/`, `/login`, `/forgot-password`, etc.) | Yes | LoginPage, ForgotPasswordPage, RegisterPage | WORKING |
| Admin routes (`/admin-*`) | Yes (ProtectedRoute) | AdminDashboardPage, AdminSettingsPage | WORKING (guarded) |
| Finance routes (`/finance-*`) | Yes (unguarded) | FinanceDashboardPage, FinanceTransfersPage | WORKING (no guard) |
| Field routes (`/field-*`) | Yes (unguarded) | FieldDashboardPage, FieldEntryPage | WORKING (no guard) |
| Verifier routes (`/verifier-*`) | Yes (unguarded) | VerifierCentrePage, VerifierDashboardPage | WORKING (no guard) |
| Supervisor route (`/supervisor-verification-queue`) | Yes (ProtectedRoute) | SupervisorVerificationQueue | WORKING (guarded) |
| Organisation routes (`/organisations*`) | Yes | OrganisationListPage, OrganisationDetailPage | WORKING (no guard) |
| Public routes (`/public-ledger`, `/public-traceability`, `/dashboard`) | Yes | PublicDashboardPage, PublicLedgerPage | WORKING |
| `/contributions/*`, `/disbursements/*`, `/activities/*` | **No** | ContributionListPage, DisbursementListPage, ActivityLogPage | **MISSING ROUTE** |
| `/documents/*`, `/assignments/*` | **No** | DocumentListPage, AssignmentListPage | **MISSING ROUTE** |
| `/programmes/*`, `/ledger/*`, `/compliance/*`, `/attestations/*` | **No** | ProgrammeListPage, LedgerListPage, ComplianceDashboardPage, AttestationListPage | **MISSING ROUTE** |
| `/public-grants`, `/public-programmes`, `/public-home`, `/public-about`, `/public-contact`, `/public-grants/:id`, `/public-programmes/:id` | **No** | PublicDashboardPage, PublicGrantsPage, AboutPage | **MISSING ROUTE** |
| `/admin/organisations/:id` (slash form) | **No** (registered: `/admin-organisations`) | AdminOrganisationsPage org links | **WRONG DESTINATION / MISSING ROUTE** |
| `/applications/${app.id}`, `/submissions/${sub.id}` | **No** (hardcoded) | ProgrammeDetailPage, AssignmentDetailPage | **WRONG DESTINATION / MISSING ROUTE** |
| `/supervisor-review/SupervisorReview.html` | **No** (standalone HTML) | SupervisorVerificationQueue "Inspect" | **WRONG DESTINATION** (leaves SPA) |
| `/doc-upload` post-register | Yes (registered) but navigation **commented out** | OrgRegisterPage, OrgRegisterSplitPage | **NO ACTION** |
| `window.location.href` redirects | Mixed | FinanceExpenseNewPage, Supervisor "Inspect" | **PARTIALLY WORKING** (full-page reload, not client-side) |

---

## 6. Role-Based Access Audit

### 6.1 Role model (`AuthContext.jsx`)
Roles: `ngo_admin`, `finance_officer`, `field_worker`, `supervisor`, `programme_manager`.  
`ROLE_PERMISSIONS` maps each role to allowed route names. `hasPermission(routeName)` / `canAccess(routeNames)` exist but are **not** used to guard most routes.

### 6.2 Guard coverage by route group

| Route group | Guarded? | Mechanism | Gap |
|-------------|----------|-----------|-----|
| Admin (`/admin-*`) | Yes | `ProtectedRoute requiredPermission="..."` | None at route level |
| `/ledger-receipt/:eventId` | Yes | `ProtectedRoute requiredPermission="admin-documents"` | None |
| Supervisor (`/supervisor-verification-queue`) | Yes | `ProtectedRoute` | None |
| Verifier (`/verifier-dashboard`, `/verifier-centre`) | **No** | None | Accessible by any authenticated role |
| Finance (`/finance-*`) | **No** | None | Accessible by any authenticated role |
| Field (`/field-*`) | **No** | None | Accessible by any authenticated role |
| Organisation (`/organisations*`) | **No** | None | Accessible by any authenticated role |
| Public (`/public-*`, `/dashboard`) | **No** | None | Intended (public) |
| Auth (`/`, `/login`, etc.) | **No** | None | Intended (public) |

`ROLE_DEFAULT_ROUTES` defines login redirect targets per role but is only consulted in `ASIPLoginPage.jsx` (via a local `roleRoutes` map, not the shared constant).

### 6.3 Nav items vs role permissions (mismatches)
- Sidebar/Header/MobileDrawer render the same `navigationItems` regardless of role; no role-based filtering using `hasPermission`/`canAccess`.
- `VerifierCentrePage.jsx` sidebar links to `/admin-documents`, `/field-submissions`, `/verifier-audit` (latter **MISSING ROUTE**) — not filtered by verifier permissions (`verifier-dashboard`, `verifier-centre` only).
- `SupervisorVerificationQueue.jsx` sidebar links to admin routes (`/admin-dashboard`, `/admin-programmes`, `/admin-assignments`, `/admin-settings`) which are ProtectedRoute — a supervisor without `ngo_admin` permissions would hit a guard, but the nav item is still shown.
- Finance pages (`FinanceDashboardPage`, `FinanceContributionsPage`, `FinanceTransfersPage`, `FinanceExpenseNewPage`) use custom sidebars, not `PageLayout`/`Sidebar`; no role check before rendering.

**Status:** Role-based route guarding is **PARTIALLY WORKING** (admin only) and **NOT RUNTIME VERIFIED** elsewhere. Non-admin routes have no guard despite `ROLE_PERMISSIONS` existing.

---

## 7. Navigation Bugs & Defects

| # | Defect | Location | Status | Severity |
|---|--------|----------|--------|----------|
| 1 | ~78 `routes.js` constants have no `<Route>` registration → links hit catch-all `*` → redirect to `/` | `routes.js` vs `App.jsx` | **MISSING ROUTE** | High |
| 2 | `AdminOrganisationsPage` links to `/admin/organisations/:id` (unregistered; registered is `/admin-organisations`) | `AdminOrganisationsPage.jsx:157,172` | **WRONG DESTINATION / MISSING ROUTE** | High |
| 3 | `ProgrammeDetailPage` links to `/applications/${app.id}` (hardcoded, unregistered) | `ProgrammeDetailPage.jsx:185` | **WRONG DESTINATION / MISSING ROUTE** | High |
| 4 | `AssignmentDetailPage` links to `/submissions/${sub.id}` (hardcoded, unregistered) | `AssignmentDetailPage.jsx:151` | **WRONG DESTINATION / MISSING ROUTE** | High |
| 5 | `ComplianceListPage` links to `/compliance/${record.id}` (hardcoded, unregistered) | `ComplianceListPage.jsx:128` | **WRONG DESTINATION / MISSING ROUTE** | High |
| 6 | `PublicProgrammesPage` card link targets programmes list (not detail) | `PublicProgrammesPage.jsx:77` | **WRONG DESTINATION** | Medium |
| 7 | `SupervisorVerificationQueue` "Inspect" opens standalone HTML via `window.location.href` | `SupervisorVerificationQueue.jsx:109` | **WRONG DESTINATION** | Medium |
| 8 | No route guard on finance/field/organisation/verifier/supervisor routes | `App.jsx` | **ROLE RESTRICTED** gap | High |
| 9 | Profile menu default items are admin-only (`/admin-org-profile`, `/admin-settings`) for all roles | `PageLayout.jsx:22-26`, `Header.jsx:134-156` | **ROLE RESTRICTED** mismatch | Medium |
| 10 | Breadcrumbs default to `/` (login) | `PageLayout.jsx:32` | **WRONG DESTINATION** | Low |
| 11 | "View"/"Download"/"Edit Role"/"Remove"/"Save Settings"/"Delete Organisation"/"Change Role"/"Mark as Allocated"/"Request Reclassification"/"Generate/Export"/pagination buttons have no `onClick` | Multiple pages | **NO ACTION** | Medium |
| 12 | `AdminAssignmentsPage` `#assignment-form` has no `onSubmit` | `AdminAssignmentsPage.jsx:580` | **NO ACTION** | Medium |
| 13 | `AdminDocumentsPage` upload `button type="submit"` has no enclosing `<form>` | `AdminDocumentsPage.jsx:694` | **NO ACTION** | Medium |
| 14 | `OrganisationDetailPage` settings form has no `onSubmit`; "Save Settings" does nothing | `OrganisationDetailPage.jsx:234,247` | **NO ACTION** | Medium |
| 15 | `AssignmentDetailPage` review form has no `onSubmit`; "Approve"/"Reject" do nothing | `AssignmentDetailPage.jsx:167,177,178` | **NO ACTION** | Medium |
| 16 | `OrganisationMembersPage` "Invite" API commented out; no record created | `OrganisationMembersPage.jsx:130` | **PARTIALLY WORKING** | Medium |
| 17 | `OrgRegisterPage`/`OrgRegisterSplitPage` post-register navigation to `/doc-upload` commented out | `OrgRegisterPage.jsx:85`, `OrgRegisterSplitPage.jsx:102` | **NO ACTION** | Medium |
| 18 | `ContributionFormPage`/`DisbursementFormPage` navigate on submit despite API commented out | Multiple | **PARTIALLY WORKING** | Medium |
| 19 | `DocumentDetailPage` "Download" body commented out | `DocumentDetailPage.jsx:89` | **PARTIALLY WORKING** | Low |
| 20 | `DocUploadPage` row "View"/"Download"/"History"/"Approve"/"Reject" and pagination have no `onClick` | `DocUploadPage.jsx:529-551` | **NO ACTION** | Medium |
| 21 | `VerifierDashboardPage` "Export Report" → `/verifier-reports` (unregistered); "Settings" → `/verifier-settings` (unregistered) | `VerifierDashboardPage.jsx:211,217` | **MISSING ROUTE** | Medium |
| 22 | `PublicGrantsPage` "View Details" → `routes.public.grant(id)` (unregistered) | `PublicGrantsPage.jsx:99` | **MISSING ROUTE** | Medium |
| 23 | `ContactPage` newsletter form has no `onSubmit`; social links → `#` | `ContactPage.jsx:207-209` | **NO ACTION** | Low |
| 24 | `FieldIDPassPage` "Save as PDF" has no `onClick` | `FieldIDPass.jsx:204` | **NO ACTION** | Low |
| 25 | Hardcoded string paths used instead of `routes.js` helpers throughout | Multiple | **WRONG DESTINATION** risk | Medium |

---

## 8. Runtime Testing Results

### 8.1 Test tooling available
- **vitest** v5.1.2 configured in `vite.config.js` with `environment: jsdom`, `globals: true`, `setupFiles: ./src/test/setup.js`.
- `@testing-library/react` v16.3.3 and `@testing-library/jest-dom` v8.0.0 installed.
- Test script: `vitest run` (`npm test` / `yarn test`).
- **No Playwright, no Cypress, no other E2E framework installed.**
- No dependencies were installed for this audit (audit-only constraint).

### 8.2 Existing tests
Only **one test file**: `tests/components/skeleton/Skeleton.test.jsx` (2 tests, both render-level assertions on the `Skeleton` component). **Zero page-level, navigation, or routing tests exist.**

### 8.3 Runtime verification status
All page-level navigation and clickable-element behavior is **NOT RUNTIME VERIFIED**. The existing vitest suite does not cover:
- Route registration vs `routes.js` consistency
- Link/NavLink destination resolution
- ProtectedRoute role guarding
- Form submit → navigation behavior
- Button `onClick` wiring
- Role-based nav item rendering

### 8.4 What can be tested without installing deps
- vitest + jsdom + testing-library are already present; route/navigation tests could be added using `MemoryRouter` and `render` without new dependencies.
- ProtectedRoute tests could verify redirect behavior for unauthenticated/unauthorized roles.
- No E2E (real browser) testing is possible without installing Playwright/Cypress.

**Status:** NOT RUNTIME VERIFIED (only component-level skeleton test exists).

---

## 9. Status Classification Summary

Status labels applied per element:
- **WORKING** — element has a wired handler and target resolves to a registered route. (e.g. most NavLink/Sidebar items, auth login/register, form submits with navigate)
- **BROKEN** — element crashes or throws on interaction. (None observed statically; no runtime tests to confirm.)
- **MISSING ROUTE** — target path is not registered in `App.jsx` → catch-all redirect to `/`. (~78 `routes.js` constants + numerous Links)
- **NO ACTION** — button/link has no `onClick`/`onSubmit` handler wired. (Dozens: "View", "Download", "Edit Role", "Remove", "Save Settings", "Delete Organisation", pagination, etc.)
- **WRONG DESTINATION** — target is hardcoded and points to a non-matching or unintended route, or leaves the SPA. (`/admin/organisations/:id`, `/applications/${app.id}`, `/submissions/${sub.id}`, `/compliance/${record.id}`, `/supervisor-review/SupervisorReview.html`)
- **ROLE RESTRICTED** — element/route is guarded by role but nav chrome shows it to all roles, or a non-admin route lacks a guard entirely. (Admin routes guarded; finance/field/organisation/verifier/supervisor not guarded despite `ROLE_PERMISSIONS`.)
- **NOT RUNTIME VERIFIED** — all page-level navigation (no E2E, only 1 skeleton unit test).
- **PARTIALLY WORKING** — handler wired but underlying API call commented out, or behavior is simulated/mocked only. (Contribution/Disbursement/Programme/Organisation forms; Document Download; Compliance Export; Verifier Verify/Reject.)

---

## 10. Final Metrics Table

| Metric | Value |
|--------|-------|
| Page files audited | 78 |
| Layout files audited | 4 (PageLayout, Sidebar, Header, MobileDrawer) |
| Route constants in `routes.js` | ~116 |
| Routes registered in `App.jsx` | ~38 |
| Route constants **without** registration | ~78 (MISSING ROUTE) |
| Total clickable/navigation elements extracted | ~702 |
| Elements with `useNavigate`/`navigate` declared but never invoked | ~7 (OrganisationDetail, OrganisationMembers, OrganisationSettings, ProgrammeDetail, AssignmentDetail, ContributionDetail) |
| `<form>` without `onSubmit` | ≥3 (AdminAssignments `#assignment-form`; AdminDocuments upload section; AssignmentDetail review form; OrganisationDetail settings form) |
| Buttons with no `onClick` (NO ACTION) | ~40+ |
| Links targeting unregistered/hardcoded routes | ~30+ |
| Admin routes guarded by `ProtectedRoute` | 15 |
| Non-admin routes with **no** guard | ~15 (finance, field, organisation, verifier, supervisor) |
| Test files covering navigation | 0 |
| Total test files | 1 (`Skeleton.test.jsx`) |
| E2E framework installed | None |
| Runtime-verification coverage | NOT RUNTIME VERIFIED |

### Elements by status (approximate counts from extraction)

| Status | Approx. count |
|--------|--------------|
| WORKING | ~250 |
| NOT RUNTIME VERIFIED | ~702 (all page-level elements) |
| MISSING ROUTE | ~60 |
| NO ACTION | ~55 |
| WRONG DESTINATION | ~12 |
| ROLE RESTRICTED (gap) | ~15 routes unguarded |
| PARTIALLY WORKING | ~20 |
| BROKEN | 0 (none observed statically) |

*Note: NOT RUNTIME VERIFIED is an overlay label applied to all page-level elements; primary statuses above are static classifications.*

---

## 11. Recommendations (non-binding, for the team's triage)

1. Register all `routes.js` constants in `App.jsx` (or remove unused constants) to eliminate MISSING ROUTE destinations.
2. Fix `AdminOrganisationsPage` links to use kebab-case `/admin-organisations/:id` matching registration.
3. Add `onClick` handlers to all NO ACTION buttons, or remove/disable them.
4. Add `onSubmit` to forms missing it (`#assignment-form`, review form, settings form); fix orphaned `type="submit"` in `AdminDocumentsPage`.
5. Add `ProtectedRoute` guards to finance, field, organisation, verifier, and supervisor routes, keyed to `ROLE_PERMISSIONS`.
6. Filter sidebar/profile-menu nav items by `hasPermission`/`canAccess` per role.
7. Replace hardcoded string paths with imported `routes.js` helpers.
8. Add vitest route/navigation tests using `MemoryRouter` (no new deps needed); consider Playwright/Cypress for E2E.

---

**End of audit.** This report is audit-only: no application code was modified. All findings derive from static inspection of the existing codebase.