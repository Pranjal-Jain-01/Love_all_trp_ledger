# Navigation Repair Plan — LoveAll Transparency Ledger

## Scope
Do NOT modify: `frontend/src/routes.js`, `frontend/src/App.jsx`, `frontend/src/context/AuthContext.jsx`, backend files, API endpoints.

## Route reality (registered in App.jsx)
Valid destinations include: `/` login, `/admin-dashboard`, `/admin-organisations`, `/organisations/:id`, `/organisations/:id/edit`, `/admin-programmes`, `/admin-programmes/:id/edit`, `/admin-assignments`, `/admin-settings`, `/verifier-dashboard`, `/supervisor-verification-queue`, `/compliance`, `/compliance/list`, `/compliance/reports`, `/compliance/audit`, `/assignments/:id`, `/ledger`, `/ledger/entries`, `/ledger/:id`, `/ledger/export`, `/dashboard`, `/public-ledger`, `/public-traceability`, plus field/finance/activity/contribution/document routes.

NOT registered (must not link to directly): `/admin/organisations/${id}`, `/applications/${app.id}`, `/submissions/${sub.id}`, `/compliance/${record.id}`, `/public-grants`, `/public-programmes`, `/public-home`, `/public-about`, `/public-contact`, `/public-grants/:id`, `/public-programmes/:id`, `/verifier-reports`, `/verifier-settings`.

## Sign-out
Use `logout` from `useAuth()` (AuthContext owns `window.location.href = routes.auth.login`), not inline `window.location.href = '/'`. This preserves existing AuthContext-owned logout behavior.

## Agent A — PageLayout.jsx + Sidebar.jsx
- PageLayout default breadcrumbs: change `{ label: 'Dashboard', href: '/' }` → href should not be login `/`. Use `/dashboard` (public dashboard) or a valid admin dashboard depending on context. Since PageLayout is shared, default to `{ label: 'Dashboard', href: '/dashboard' }`.
- Sidebar sign-out: `to="/"` → replace with logout action via `useAuth().logout()` (role-agnostic "Switch Role / Sign Out").
- Role-appropriate visibility: Sidebar receives `navigationItems` from each page caller (already caller-controlled), so PageLayout/Sidebar themselves don't need role gating — but ensure default `activeRoute` highlighting works and the sign-out uses logout.
- `aria-current` uses `item.path === activeRoute` — fine once callers pass correct activeRoute.

## Agent B — Header.jsx + MobileDrawer.jsx
- Profile dropdown default (no children): links to `/admin-org-profile`, `/admin-settings`, `/` (sign out). These are admin-only. Fix: role-gate admin links so non-admin roles don't see them; sign-out → `logout()`; Organisation Profile → valid `/admin-org-profile`.
- Header `user.role` displayed; role-appropriate visibility via `useAuth()` (`isAdmin`, `hasPermission`).
- Mobile drawer sign-out `to="/"` → logout.
- Avoid `window.location` reloads; use NavLink/react-router.

## Agent C — AdminOrganisationsPage.jsx + ProgrammeDetailPage.jsx
- AdminOrganisationsPage: `Link to={`/admin/organisations/${org.id}`}` (×2: name link + View button) → correct to `/organisations/${org.id}` (registered). Edit button currently does nothing (plain `<button>`) → link to `/organisations/${org.id}/edit`. Register link `href="/org-register"` → keep (valid auth route) but use Link/navigate instead of `<a href>` if desired.
- ProgrammeDetailPage: `<Link to={`/applications/${app.id}`}>` Review link → not registered. No applications detail page exists → replace with in-page review drawer/modal using existing `app` data, OR link to valid existing destination. Use an in-page drawer.

## Agent D — AssignmentDetailPage.jsx + ComplianceListPage.jsx + PublicGrantsPage.jsx
- AssignmentDetailPage: `<Link to={`/submissions/${sub.id}`}>` Review → not registered. No submissions detail page → in-page review drawer/modal using `sub` data.
- ComplianceListPage: `<Link to={`/compliance/${record.id}`}>` View → not registered. Registered compliance routes are `/compliance`, `/compliance/list`, `/reports`, `/audit`. No record detail page → in-page detail drawer/modal using `record` data.
- PublicGrantsPage: `<Link to={routes.public.grants}>` → `/public-grants` NOT registered. Grant cards navigate back to list. Fix: cards should link to a valid existing destination. No public grant detail page registered → in-page grant detail drawer/modal using grant data, OR keep cards opening an in-page detail view.

## Agent E — VerifierDashboardPage.jsx + SupervisorVerificationQueue.jsx
- VerifierDashboardPage: "⚙️ Settings" button has no handler → wire to `/admin-settings` (valid) or in-page settings. Also "Export Report" no handler. These are buttons without navigation; wire Settings to `/admin-settings`.
- SupervisorVerificationQueue: `handleInspect` uses `window.location.href` to open standalone `SupervisorReview.html` → replace with in-page review drawer/modal using existing `record` data (recordId, workerName, programme, location, meals, photoAsset, approvalState).

## Agent F — PublicProgrammesPage.jsx + PublicDashboardPage.jsx + PublicLedgerPage.jsx + PublicTraceabilityDashboard.jsx + AboutPage.jsx
- PublicProgrammesPage: `<Link to={routes.public.programmes}>` → `/public-programmes` NOT registered; cards navigate back to list. Fix: in-page programme detail drawer/modal using `prog` data.
- PublicDashboardPage: brand nav `routes.public.home` → `/public-home` NOT registered; use `/dashboard`. "Partner Portal" `to="/" ` → login `/` is valid but conceptually Partner Portal; keep `/` (login) or map to a valid public page. Nav links to `routes.public.grants` (`/public-grants`, not registered) → these are "Expense Explorer". No grants page registered → either remove or point to `/public-ledger` (valid). Footer similar.
- PublicLedgerPage: `<a href="/public-ledger">`, `<a href="/public-traceability">`, `<a href="/">` → replace `<a href>` with `<Link to>` (React Router), `href="/" ` → `/` login valid.
- PublicTraceabilityDashboard: `<a href="/public-ledger">`, `<a href="/">` → replace with `<Link to>`.
- AboutPage: `routes.auth.register` → `/org-register` valid. Fine.

## Verification
- Inspect every modified link; verify against App.jsx router.
- Run `npm run build` (vite build) in frontend/.
- Run `npm test` (vitest) if applicable.
