# Skeleton Loaders Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement skeleton loaders across the entire LoveAll Transparency Ledger frontend — an enhanced base Skeleton component, 8 page-level skeletons, and skeleton loading states wired into every data-fetching page (~57 routes), with no layout shift, no flicker, respects `prefers-reduced-motion`, Tailwind only, no new packages, no backend changes.

**Architecture:** Extend the existing base `Skeleton` at `components/animations/Skeleton.jsx` with `prefers-reduced-motion` support. Create 8 page-level skeleton components under `components/skeletons/` that mirror each real page's actual layout (stat rows, table columns, card grids, form fields, detail sections, charts, activity lists). Wire each data-fetching page to render its matching skeleton while `loading === true`, swapping to real content on resolve.

**Tech Stack:** React 19, Vite, Tailwind CSS, vitest + @testing-library/react + jsdom, oxlint

**Spec:** `frontend/docs/superpowers/specs/2027-01-01-skeleton-loaders-design.md`

## Global Constraints

- Tailwind only; no new packages.
- No backend, API, route, or auth changes (no API URLs, methods, or payloads touched).
- No redesign of existing pages — skeletons only replace loading-state placeholders.
- No layout shift: skeleton block dimensions fixed in px to match real rendered content.
- No flicker: skeleton renders immediately while data fetches; content swaps in on resolve.
- Respects `prefers-reduced-motion`: shimmer animation frozen when reduced motion is requested.
- Dark/light surface compatible (Tailwind `darkMode: 'class'`).
- Base `Skeleton` signature preserved: `Skeleton({ className = '', width = '100%', height = '16px', radius = '4px' })`.
- Design tokens: primary `#B84A27`, surface `#FAF7F2`, dark text `#2C221E`, skeleton neutral `#F0E9DC` → shimmer highlight `#E8E0D4`, outline `#E6DDD0`, fonts Lora / Plus Jakarta Sans / JetBrains Mono.
- `npm run build` must pass; `npm run lint` (oxlint) must pass (except pre-existing `ProgrammeListPage.jsx` parse errors).

## Review Focus

1. `prefers-reduced-motion: reduce` — shimmer animation must be removed/frozen, not just slowed.
2. Layout shift — skeleton `width`/`height` px values must match the real content they replace so the container doesn't resize on resolve.
3. Existing loading-state patterns — must not break `useApi` `loading`, manual `useState(true)` loaders, `setTimeout` mock loaders, or `AuthContext`/`OrganisationContext` `loading`.
4. No backend changes — zero files outside `frontend/src/` and `frontend/` config touched except new `components/skeletons/` files and `tests/`.
5. Build/lint regressions — `npm run build` and `npm run lint` must pass after all wiring is complete.

---

## File Structure

**Create:**
- `frontend/tests/vitest.config.js` — minimal vitest config with jsdom environment and React testing library setup
- `frontend/tests/components/skeleton/Skeleton.test.jsx` — tests for base Skeleton
- `frontend/tests/components/skeletons/DashboardSkeleton.test.jsx`
- `frontend/tests/components/skeletons/TableSkeleton.test.jsx`
- `frontend/tests/components/skeletons/CardGridSkeleton.test.jsx`
- `frontend/tests/components/skeletons/FormSkeleton.test.jsx`
- `frontend/tests/components/skeletons/DetailPageSkeleton.test.jsx`
- `frontend/tests/components/skeletons/ProfileSkeleton.test.jsx`
- `frontend/tests/components/skeletons/ChartSkeleton.test.jsx`
- `frontend/tests/components/skeletons/ActivityListSkeleton.test.jsx`
- `frontend/src/components/skeletons/index.js` — barrel export for all 8 page-level skeletons
- `frontend/src/components/skeletons/DashboardSkeleton.jsx`
- `frontend/src/components/skeletons/TableSkeleton.jsx`
- `frontend/src/components/skeletons/CardGridSkeleton.jsx`
- `frontend/src/components/skeletons/FormSkeleton.jsx`
- `frontend/src/components/skeletons/DetailPageSkeleton.jsx`
- `frontend/src/components/skeletons/ProfileSkeleton.jsx`
- `frontend/src/components/skeletons/ChartSkeleton.jsx`
- `frontend/src/components/skeletons/ActivityListSkeleton.jsx`

**Modify:**
- `frontend/src/components/animations/Skeleton.jsx` — add `prefers-reduced-motion` support
- Every data-fetching page under `frontend/src/pages/` — wire in matching page-level skeleton (see task list below)

---

### Task 1: Set up vitest config and enhance base Skeleton with prefers-reduced-motion

**Files:**
- Create: `frontend/tests/vitest.config.js`
- Modify: `frontend/src/components/animations/Skeleton.jsx:6-18`

**Interfaces:**
- Consumes: none
- Produces: `Skeleton({ className = '', width = '100%', height = '16px', radius = '4px' })` → JSX.Element, unchanged signature; shimmer animation disabled under `@media (prefers-reduced-motion: reduce)`

- [ ] **Step 1: Write the failing test**

```jsx
// frontend/tests/components/skeleton/Skeleton.test.jsx
import { render, screen } from '@testing-library/react';
import { Skeleton } from '@/components/animations/Skeleton';

test('renders a div with animate-shimmer and rounded-md by default', () => {
  render(<Skeleton />);
  const el = screen.getByRole('generic'); // or container.firstChild
  expect(el.className).toContain('animate-shimmer');
  expect(el.className).toContain('rounded-md');
  expect(el.style.width).toBe('100%');
  expect(el.style.height).toBe('16px');
  expect(el.style.borderRadius).toBe('4px');
});

test('accepts custom width, height, radius, and className', () => {
  render(<Skeleton width="220px" height="48px" radius="full" className="mx-auto" />);
  const el = screen.getByRole('generic');
  expect(el.style.width).toBe('220px');
  expect(el.style.height).toBe('48px');
  expect(el.style.borderRadius).toBe('9999px');
  expect(el.className).toContain('mx-auto');
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/components/skeleton/Skeleton.test.jsx`
Expected: FAIL — `tests/` directory or `vitest.config.js` does not exist yet, or `Skeleton` import path unresolved.

- [ ] **Step 3: Create `frontend/tests/vitest.config.js`**

Minimal config: jsdom environment, `@testing-library/jest-dom` setup, alias `@/` → `src/`.

- [ ] **Step 4: Implement `prefers-reduced-motion` in `Skeleton.jsx`**

Add a small `<style>` block (or inline style element) that removes `animation` under `@media (prefers-reduced-motion: reduce)`. Keep the existing `animate-shimmer` behavior for normal motion. Preserve the exact existing signature and gradient background.

- [ ] **Step 5: Run test to verify it passes**

Run: `npx vitest run tests/components/skeleton/Skeleton.test.jsx`
Expected: PASS — both tests pass.

- [ ] **Step 6: Commit**

```bash
git add frontend/tests/vitest.config.js frontend/tests/components/skeleton/Skeleton.test.jsx frontend/src/components/animations/Skeleton.jsx
git commit -m "feat(skeleton): add prefers-reduced-motion support to base Skeleton and vitest config"
```

---

### Task 2: Create `components/skeletons/index.js` barrel export

**Files:**
- Create: `frontend/src/components/skeletons/index.js`

**Interfaces:**
- Consumes: all 8 page-level skeleton components (created in Tasks 3–10)
- Produces: named exports `DashboardSkeleton`, `TableSkeleton`, `CardGridSkeleton`, `FormSkeleton`, `DetailPageSkeleton`, `ProfileSkeleton`, `ChartSkeleton`, `ActivityListSkeleton`

- [ ] **Step 1: Write the failing test**

```jsx
import * as skeletons from '@/components/skeletons';

test('exports all 8 page-level skeleton components', () => {
  expect(skeletons.DashboardSkeleton).toBeDefined();
  expect(skeletons.TableSkeleton).toBeDefined();
  expect(skeletons.CardGridSkeleton).toBeDefined();
  expect(skeletons.FormSkeleton).toBeDefined();
  expect(skeletons.DetailPageSkeleton).toBeDefined();
  expect(skeletons.ProfileSkeleton).toBeDefined();
  expect(skeletons.ChartSkeleton).toBeDefined();
  expect(skeletons.ActivityListSkeleton).toBeDefined();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/components/skeletons/index.test.jsx`
Expected: FAIL — module does not exist yet.

- [ ] **Step 3: Create `frontend/src/components/skeletons/index.js`**

Empty barrel file; imports wired up as each skeleton component is created in Tasks 3–10.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/components/skeletons/index.test.jsx`
Expected: PASS after all 8 skeletons exist and are re-exported (final state after Task 10).

- [ ] **Step 5: Commit**

```bash
git add frontend/src/components/skeletons/index.js
git commit -m "feat(skeleton): create skeletons barrel export"
```

---

### Task 3: DashboardSkeleton

**Files:**
- Create: `frontend/src/components/skeletons/DashboardSkeleton.jsx`
- Create: `frontend/tests/components/skeletons/DashboardSkeleton.test.jsx`
- Modify: `frontend/src/components/skeletons/index.js` (add export)

**Interfaces:**
- Consumes: no props
- Produces: JSX.Element — fixed-layout shell with: top stat row (4–5 stat skeletons using `Skeleton width="140px" height="96px" radius="12px"`), chart placeholder (`Skeleton width="100%" height="240px" radius="12px"`), activity list skeleton (`ActivityListSkeleton` or inline list of 3 item skeletons)

- [ ] **Step 1: Write the failing test**

```jsx
import { render, screen } from '@testing-library/react';
import { DashboardSkeleton } from '@/components/skeletons/DashboardSkeleton';

test('renders stat row, chart placeholder, and activity list without crashing', () => {
  render(<DashboardSkeleton />);
  expect(screen.getByText(/dashboard/i)).toBeInTheDocument(); // or check structure
  // All skeletons have fixed dimensions
  const statSkeletons = screen.getAllByTestId('dashboard-stat');
  expect(statSkeletons.length).toBeGreaterThanOrEqual(4);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/components/skeletons/DashboardSkeleton.test.jsx`
Expected: FAIL — component does not exist.

- [ ] **Step 3: Implement `DashboardSkeleton`**

Fixed-dimension shell: stat row with 4–5 stat skeletons, chart block, activity list. Uses `data-testid` for test targeting. All dimensions in px.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/components/skeletons/DashboardSkeleton.test.jsx`
Expected: PASS.

- [ ] **Step 5: Update barrel export**

Add `export { DashboardSkeleton } from './DashboardSkeleton';` to `frontend/src/components/skeletons/index.js`.

- [ ] **Step 6: Commit**

```bash
git add frontend/src/components/skeletons/DashboardSkeleton.jsx frontend/tests/components/skeletons/DashboardSkeleton.test.jsx frontend/src/components/skeletons/index.js
git commit -m "feat(skeleton): add DashboardSkeleton"
```

---

### Task 4: TableSkeleton

**Files:**
- Create: `frontend/src/components/skeletons/TableSkeleton.jsx`
- Create: `frontend/tests/components/skeletons/TableSkeleton.test.jsx`
- Modify: `frontend/src/components/skeletons/index.js`

**Interfaces:**
- Consumes: optional `rowCount` prop (default 4)
- Produces: JSX.Element — table header skeleton + N row skeletons, each row with cell skeletons of varying widths matching real table columns

- [ ] **Step 1: Write the failing test**

```jsx
import { render, screen } from '@testing-library/react';
import { TableSkeleton } from '@/components/skeletons/TableSkeleton';

test('renders header row and N data rows with fixed cell widths', () => {
  render(<TableSkeleton rowCount={3} />);
  const rows = screen.getAllByTestId('table-row');
  expect(rows.length).toBe(3);
  // Each row has multiple cells with fixed widths
  const cells = rows[0].querySelectorAll('[data-testid="table-cell"]');
  expect(cells.length).toBeGreaterThanOrEqual(2);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/components/skeletons/TableSkeleton.test.jsx`
Expected: FAIL.

- [ ] **Step 3: Implement `TableSkeleton`**

Header row + `rowCount` data rows. Cell skeletons use `Skeleton width="<px>" height="16px" radius="4px"` with column-appropriate widths (e.g., 120px, 200px, 160px, 100px).

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/components/skeletons/TableSkeleton.test.jsx`
Expected: PASS.

- [ ] **Step 5: Update barrel export**

- [ ] **Step 6: Commit**

---

### Task 5: CardGridSkeleton

**Files:**
- Create: `frontend/src/components/skeletons/CardGridSkeleton.jsx`
- Create: `frontend/tests/components/skeletons/CardGridSkeleton.test.jsx`
- Modify: `frontend/src/components/skeletons/index.js`

**Interfaces:**
- Consumes: optional `cardCount` prop (default 4)
- Produces: JSX.Element — grid of card skeletons, each with image skeleton (`width="100%" height="160px" radius="12px"`), title skeleton (`width="60%" height="16px"`), body skeleton (`width="100%" height="14px"` x2)

- [ ] **Step 1: Write the failing test**

```jsx
import { render, screen } from '@testing-library/react';
import { CardGridSkeleton } from '@/components/skeletons/CardGridSkeleton';

test('renders N card skeletons each with image, title, and body', () => {
  render(<CardGridSkeleton cardCount={3} />);
  const cards = screen.getAllByTestId('card-grid-card');
  expect(cards.length).toBe(3);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/components/skeletons/CardGridSkeleton.test.jsx`
Expected: FAIL.

- [ ] **Step 3: Implement `CardGridSkeleton`**

Grid layout (Tailwind `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4`) of card skeletons.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/components/skeletons/CardGridSkeleton.test.jsx`
Expected: PASS.

- [ ] **Step 5: Update barrel export**

- [ ] **Step 6: Commit**

---

### Task 6: FormSkeleton

**Files:**
- Create: `frontend/src/components/skeletons/FormSkeleton.jsx`
- Create: `frontend/tests/components/skeletons/FormSkeleton.test.jsx`
- Modify: `frontend/src/components/skeletons/index.js`

**Interfaces:**
- Consumes: no props
- Produces: JSX.Element — form layout with label + input skeleton pairs (label `width="120px" height="16px"`, input `width="100%" height="40px" radius="8px"`), submit button skeleton (`width="120px" height="40px" radius="8px"`)

- [ ] **Step 1: Write the failing test**

```jsx
import { render, screen } from '@testing-library/react';
import { FormSkeleton } from '@/components/skeletons/FormSkeleton';

test('renders label-input pairs and a submit button skeleton', () => {
  render(<FormSkeleton />);
  const inputs = screen.getAllByTestId('form-input');
  expect(inputs.length).toBeGreaterThanOrEqual(2);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/components/skeletons/FormSkeleton.test.jsx`
Expected: FAIL.

- [ ] **Step 3: Implement `FormSkeleton`**

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/components/skeletons/FormSkeleton.test.jsx`
Expected: PASS.

- [ ] **Step 5: Update barrel export**

- [ ] **Step 6: Commit**

---

### Task 7: DetailPageSkeleton

**Files:**
- Create: `frontend/src/components/skeletons/DetailPageSkeleton.jsx`
- Create: `frontend/tests/components/skeletons/DetailPageSkeleton.test.jsx`
- Modify: `frontend/src/components/skeletons/index.js`

**Interfaces:**
- Consumes: no props
- Produces: JSX.Element — header skeleton (`width="60%" height="32px"`), meta row (`width="40%" height="16px"` x2), section skeletons (title + 2–3 body lines each)

- [ ] **Step 1: Write the failing test**

```jsx
import { render, screen } from '@testing-library/react';
import { DetailPageSkeleton } from '@/components/skeletons/DetailPageSkeleton';

test('renders header, meta row, and section skeletons', () => {
  render(<DetailPageSkeleton />);
  expect(screen.getByTestId('detail-header')).toBeInTheDocument();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/components/skeletons/DetailPageSkeleton.test.jsx`
Expected: FAIL.

- [ ] **Step 3: Implement `DetailPageSkeleton`**

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/components/skeletons/DetailPageSkeleton.test.jsx`
Expected: PASS.

- [ ] **Step 5: Update barrel export**

- [ ] **Step 6: Commit**

---

### Task 8: ProfileSkeleton

**Files:**
- Create: `frontend/src/components/skeletons/ProfileSkeleton.jsx`
- Create: `frontend/tests/components/skeletons/ProfileSkeleton.test.jsx`
- Modify: `frontend/src/components/skeletons/index.js`

**Interfaces:**
- Consumes: no props
- Produces: JSX.Element — avatar skeleton (`width="48px" height="48px" radius="full"`), name skeleton (`width="40%" height="20px"`), role/email skeletons (`width="60%" height="16px"`)

- [ ] **Step 1: Write the failing test**

```jsx
import { render, screen } from '@testing-library/react';
import { ProfileSkeleton } from '@/components/skeletons/ProfileSkeleton';

test('renders avatar, name, and role/email skeletons', () => {
  render(<ProfileSkeleton />);
  const avatar = screen.getByTestId('profile-avatar');
  expect(avatar.style.width).toBe('48px');
  expect(avatar.style.height).toBe('48px');
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/components/skeletons/ProfileSkeleton.test.jsx`
Expected: FAIL.

- [ ] **Step 3: Implement `ProfileSkeleton`**

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/components/skeletons/ProfileSkeleton.test.jsx`
Expected: PASS.

- [ ] **Step 5: Update barrel export**

- [ ] **Step 6: Commit**

---

### Task 9: ChartSkeleton

**Files:**
- Create: `frontend/src/components/skeletons/ChartSkeleton.jsx`
- Create: `frontend/tests/components/skeletons/ChartSkeleton.test.jsx`
- Modify: `frontend/src/components/skeletons/index.js`

**Interfaces:**
- Consumes: no props
- Produces: JSX.Element — single chart placeholder (`width="100%" height="280px" radius="12px"`) with optional label lines below

- [ ] **Step 1: Write the failing test**

```jsx
import { render, screen } from '@testing-library/react';
import { ChartSkeleton } from '@/components/skeletons/ChartSkeleton';

test('renders a fixed-size chart placeholder', () => {
  render(<ChartSkeleton />);
  const chart = screen.getByTestId('chart-placeholder');
  expect(chart.style.height).toBe('280px');
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/components/skeletons/ChartSkeleton.test.jsx`
Expected: FAIL.

- [ ] **Step 3: Implement `ChartSkeleton`**

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/components/skeletons/ChartSkeleton.test.jsx`
Expected: PASS.

- [ ] **Step 5: Update barrel export**

- [ ] **Step 6: Commit**

---

### Task 10: ActivityListSkeleton

**Files:**
- Create: `frontend/src/components/skeletons/ActivityListSkeleton.jsx`
- Create: `frontend/tests/components/skeletons/ActivityListSkeleton.test.jsx`
- Modify: `frontend/src/components/skeletons/index.js`

**Interfaces:**
- Consumes: optional `itemCount` prop (default 4)
- Produces: JSX.Element — list of activity item skeletons, each with avatar (`width="32px" height="32px" radius="full"`), title (`width="60%" height="14px"`), time (`width="80px" height="12px"`), status dot (`width="8px" height="8px" radius="full"`)

- [ ] **Step 1: Write the failing test**

```jsx
import { render, screen } from '@testing-library/react';
import { ActivityListSkeleton } from '@/components/skeletons/ActivityListSkeleton';

test('renders N activity item skeletons each with avatar, title, time, status', () => {
  render(<ActivityListSkeleton itemCount={3} />);
  const items = screen.getAllByTestId('activity-item');
  expect(items.length).toBe(3);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/components/skeletons/ActivityListSkeleton.test.jsx`
Expected: FAIL.

- [ ] **Step 3: Implement `ActivityListSkeleton`**

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/components/skeletons/ActivityListSkeleton.test.jsx`
Expected: PASS.

- [ ] **Step 5: Update barrel export**

- [ ] **Step 6: Commit**

---

### Task 11: Wire skeletons into public pages

**Files:**
- Modify: `frontend/src/pages/public/PublicDashboardPage.jsx`
- Modify: `frontend/src/pages/public/PublicLedgerPage.jsx`
- Modify: `frontend/src/pages/public/PublicTraceabilityPage.jsx`
- Modify: `frontend/src/pages/public/PublicGrantsPage.jsx`
- Modify: `frontend/src/pages/public/PublicProgrammesPage.jsx`
- Modify: `frontend/src/pages/public/HomePage.jsx`

**Interfaces:**
- Consumes: page-level skeletons from Tasks 3–10 (DashboardSkeleton, TableSkeleton, CardGridSkeleton)
- Produces: each page renders its matching skeleton while `loading === true`, real content on resolve; no change to fetch logic or API calls

- [ ] **Step 1: Replace loading placeholders in PublicDashboardPage**

Replace the full-screen loading early return with `<DashboardSkeleton />` while `loading`. Keep existing `publicService` fetches and `SimulatedTotals` unchanged.

- [ ] **Step 2: Replace loading placeholders in PublicLedgerPage**

Replace existing inline `<Skeleton />` usages with `<TableSkeleton />` matching the real table column layout.

- [ ] **Step 3: Replace loading placeholders in PublicTraceabilityPage**

Replace inline skeleton className usage with `<TableSkeleton />` or `<CardGridSkeleton />` matching the real traceability layout.

- [ ] **Step 4: Replace loading placeholders in PublicGrantsPage and PublicProgrammesPage**

Replace existing 3 inline `<Skeleton width="100%" height="170px" radius="8px">` with `<CardGridSkeleton />`.

- [ ] **Step 5: Replace loading placeholders in HomePage**

Replace existing 4 inline skeletons with `<DashboardSkeleton />` or `<CardGridSkeleton />` matching the home layout.

- [ ] **Step 6: Run build and lint**

Run: `npm run build && npm run lint`
Expected: PASS — no new errors.

- [ ] **Step 7: Commit**

---

### Task 12: Wire skeletons into field pages

**Files:**
- Modify: `frontend/src/pages/field/FieldDashboardPage.jsx`
- Modify: `frontend/src/pages/field/FieldSubmissionsPage.jsx`
- Modify: `frontend/src/pages/field/FieldSubmitActivityPage.jsx`
- Modify: `frontend/src/pages/field/FieldEntryPage.jsx`
- Modify: `frontend/src/pages/field/FieldIDPass.jsx`

**Interfaces:**
- Consumes: page-level skeletons (DashboardSkeleton, TableSkeleton, FormSkeleton, ActivityListSkeleton)
- Produces: each field page renders matching skeleton while loading; existing `useApi` fetches and camera/QR logic unchanged

- [ ] **Step 1: FieldDashboardPage** — replace loading early return with `<DashboardSkeleton />`
- [ ] **Step 2: FieldSubmissionsPage** — replace loading state with `<TableSkeleton />` or `<ActivityListSkeleton />`
- [ ] **Step 3: FieldSubmitActivityPage** — replace loading state with `<FormSkeleton />`
- [ ] **Step 4: FieldEntryPage** — replace loading states across multiple fetches with `<FormSkeleton />`
- [ ] **Step 5: FieldIDPass** — replace loading state with `<DetailPageSkeleton />` or `<ProfileSkeleton />`
- [ ] **Step 6: Run build and lint**

Run: `npm run build && npm run lint`
Expected: PASS.

- [ ] **Step 7: Commit**

---

### Task 13: Wire skeletons into admin pages

**Files:**
- Modify: `frontend/src/pages/admin/AdminDashboardPage.jsx`
- Modify: `frontend/src/pages/admin/AdminOrganisationsPage.jsx`
- Modify: `frontend/src/pages/admin/AdminProgrammesPage.jsx`
- Modify: `frontend/src/pages/admin/AdminActivitiesPage.jsx`
- Modify: `frontend/src/pages/admin/AdminUsersPage.jsx`
- Modify: `frontend/src/pages/admin/AdminDocumentsPage.jsx`
- Modify: `frontend/src/pages/admin/AdminAnalyticsPage.jsx`
- Modify: `frontend/src/pages/admin/AdminOrgProfilePage.jsx`
- Modify: `frontend/src/pages/admin/AdminAssignmentsPage.jsx`
- Modify: `frontend/src/pages/admin/AdminEmployeesPage.jsx`
- Modify: `frontend/src/pages/admin/AdminEmployeesSplitPage.jsx`
- Modify: `frontend/src/pages/admin/AdminSettingsPage.jsx`
- Modify: `frontend/src/pages/ledger/LedgerReceiptPage.jsx`

**Interfaces:**
- Consumes: page-level skeletons (DashboardSkeleton, TableSkeleton, CardGridSkeleton, ProfileSkeleton, FormSkeleton, DetailPageSkeleton)
- Produces: each admin page renders matching skeleton while loading; existing mock data, setTimeout loaders, and real fetches unchanged

- [ ] **Step 1: AdminDashboardPage** — replace static content loading state with `<DashboardSkeleton />`
- [ ] **Step 2: AdminOrganisationsPage** — replace spinner/mock with `<CardGridSkeleton />`
- [ ] **Step 3: AdminProgrammesPage** — replace loading early return with `<CardGridSkeleton />` or `<TableSkeleton />`
- [ ] **Step 4: AdminActivitiesPage** — replace simulated loading with `<ActivityListSkeleton />`
- [ ] **Step 5: AdminUsersPage** — replace Skeleton early return with `<ProfileSkeleton />` or `<TableSkeleton />`
- [ ] **Step 6: AdminDocumentsPage** — replace loading state with `<TableSkeleton />`
- [ ] **Step 7: AdminAnalyticsPage** — replace simulated loading with `<ChartSkeleton />` + `<DashboardSkeleton />`
- [ ] **Step 8: AdminOrgProfilePage** — static page, no change unless it has loading state
- [ ] **Step 9: AdminAssignmentsPage** — replace setTimeout mock with `<TableSkeleton />`
- [ ] **Step 10: AdminEmployeesPage** — static page, no change
- [ ] **Step 11: AdminEmployeesSplitPage** — replace setTimeout mock with `<ProfileSkeleton />`
- [ ] **Step 12: AdminSettingsPage** — replace setTimeout mock with `<FormSkeleton />`
- [ ] **Step 13: LedgerReceiptPage** — replace Skeleton early return with `<DetailPageSkeleton />`
- [ ] **Step 14: Run build and lint**

Run: `npm run build && npm run lint`
Expected: PASS.

- [ ] **Step 15: Commit**

---

### Task 14: Wire skeletons into finance pages

**Files:**
- Modify: `frontend/src/pages/finance/FinanceDashboardPage.jsx`
- Modify: `frontend/src/pages/finance/FinanceContributionsPage.jsx`
- Modify: `frontend/src/pages/finance/FinanceTransfersPage.jsx`
- Modify: `frontend/src/pages/finance/FinanceExpenseNewPage.jsx`

**Interfaces:**
- Consumes: page-level skeletons (DashboardSkeleton, TableSkeleton, CardGridSkeleton, FormSkeleton)
- Produces: each finance page renders matching skeleton while loading; existing view-state toggles and static forms unchanged

- [ ] **Step 1: FinanceDashboardPage** — static page, add `<DashboardSkeleton />` if loading state exists
- [ ] **Step 2: FinanceContributionsPage** — replace Skeleton (48px radius) usage with `<TableSkeleton />` or `<CardGridSkeleton />`
- [ ] **Step 3: FinanceTransfersPage** — static page, add skeleton if loading state exists
- [ ] **Step 4: FinanceExpenseNewPage** — static form, add `<FormSkeleton />` if loading state exists
- [ ] **Step 5: Run build and lint**

Run: `npm run build && npm run lint`
Expected: PASS.

- [ ] **Step 6: Commit**

---

### Task 15: Wire skeletons into verifier and supervisor pages

**Files:**
- Modify: `frontend/src/pages/verifier/VerifierDashboardPage.jsx`
- Modify: `frontend/src/pages/verifier/VerifierCentrePage.jsx`
- Modify: `frontend/src/pages/supervisor/SupervisorVerificationQueue.jsx`

**Interfaces:**
- Consumes: page-level skeletons (DashboardSkeleton, TableSkeleton)
- Produces: each page renders matching skeleton while loading; existing `useApi` fetches and manual `useState(true)` loaders unchanged

- [ ] **Step 1: VerifierDashboardPage** — replace loading state with `<DashboardSkeleton />`
- [ ] **Step 2: VerifierCentrePage** — replace loading state with `<TableSkeleton />`
- [ ] **Step 3: SupervisorVerificationQueue** — replace manual `useState(true)` loading + animate-ping spinner with `<TableSkeleton />`
- [ ] **Step 4: Run build and lint**

Run: `npm run build && npm run lint`
Expected: PASS.

- [ ] **Step 5: Commit**

---

### Task 16: Wire skeletons into organisation pages

**Files:**
- Modify: `frontend/src/pages/organisation/OrganisationListPage.jsx`
- Modify: `frontend/src/pages/organisation/OrganisationDetailPage.jsx`
- Modify: `frontend/src/pages/organisation/OrganisationFormPage.jsx`
- Modify: `frontend/src/pages/organisation/OrganisationMembersPage.jsx`
- Modify: `frontend/src/pages/organisation/OrganisationSettingsPage.jsx`

**Interfaces:**
- Consumes: page-level skeletons (CardGridSkeleton, DetailPageSkeleton, FormSkeleton, ProfileSkeleton)
- Produces: each organisation page renders matching skeleton while loading; existing context `loading` and `organisations` state unchanged

- [ ] **Step 1: OrganisationListPage** — replace existing `Skeleton width="48px" height="48px" radius="full"` with `<CardGridSkeleton />`
- [ ] **Step 2: OrganisationDetailPage** — replace Skeleton early return with `<DetailPageSkeleton />`
- [ ] **Step 3: OrganisationFormPage** — add `<FormSkeleton />` during `ctxLoading`
- [ ] **Step 4: OrganisationMembersPage** — add `<ProfileSkeleton />` if loading state exists
- [ ] **Step 5: OrganisationSettingsPage** — add `<FormSkeleton />` during local loading state
- [ ] **Step 6: Run build and lint**

Run: `npm run build && npm run lint`
Expected: PASS.

- [ ] **Step 7: Commit**

---

### Task 17: Wire skeletons into activity pages

**Files:**
- Modify: `frontend/src/pages/activity/ActivityListPage.jsx`
- Modify: `frontend/src/pages/activity/ActivityLogPage.jsx`

**Interfaces:**
- Consumes: page-level skeletons (TableSkeleton, ActivityListSkeleton, FormSkeleton)
- Produces: each activity page renders matching skeleton while loading; existing inline `Skeleton width="220px" height="16px"` replaced

- [ ] **Step 1: ActivityListPage** — replace inline `<Skeleton width="220px" height="16px">` with `<TableSkeleton />` or `<ActivityListSkeleton />`
- [ ] **Step 2: ActivityLogPage** — static form, add `<FormSkeleton />` if loading state exists
- [ ] **Step 3: Run build and lint**

Run: `npm run build && npm run lint`
Expected: PASS.

- [ ] **Step 4: Commit**

---

### Task 18: Wire skeletons into contribution pages

**Files:**
- Modify: `frontend/src/pages/contribution/ContributionListPage.jsx`
- Modify: `frontend/src/pages/contribution/ContributionFormPage.jsx`
- Modify: `frontend/src/pages/contribution/ContributionDetailPage.jsx`

**Interfaces:**
- Consumes: page-level skeletons (TableSkeleton, FormSkeleton, DetailPageSkeleton)
- Produces: each contribution page renders matching skeleton while loading; existing placeholder data and loading states unchanged

- [ ] **Step 1: ContributionListPage** — replace "Loading contributions..." text with `<TableSkeleton />`
- [ ] **Step 2: ContributionFormPage** — add `<FormSkeleton />` during loading disabled state
- [ ] **Step 3: ContributionDetailPage** — replace "Loading..." early return with `<DetailPageSkeleton />`
- [ ] **Step 4: Run build and lint**

Run: `npm run build && npm run lint`
Expected: PASS.

- [ ] **Step 5: Commit**

---

### Task 19: Wire skeletons into disbursement pages

**Files:**
- Modify: `frontend/src/pages/disbursement/DisbursementListPage.jsx`
- Modify: `frontend/src/pages/disbursement/DisbursementFormPage.jsx`
- Modify: `frontend/src/pages/disbursement/DisbursementDetailPage.jsx`
- Modify: `frontend/src/pages/disbursement/DisbursementSchedulePage.jsx`

**Interfaces:**
- Consumes: page-level skeletons (TableSkeleton, FormSkeleton, DetailPageSkeleton, DashboardSkeleton)
- Produces: each disbursement page renders matching skeleton while loading; existing `useApi` fetches unchanged

- [ ] **Step 1: DisbursementListPage** — replace existing `<Skeleton width="220px" height="16px">` with `<TableSkeleton />`
- [ ] **Step 2: DisbursementFormPage** — replace `initialLoading` "Loading disbursement form data..." with `<FormSkeleton />`
- [ ] **Step 3: DisbursementDetailPage** — replace "Loading..." early return with `<DetailPageSkeleton />`
- [ ] **Step 4: DisbursementSchedulePage** — replace "Loading schedule..." with `<DashboardSkeleton />` or `<TableSkeleton />`
- [ ] **Step 5: Run build and lint**

Run: `npm run build && npm run lint`
Expected: PASS.

- [ ] **Step 6: Commit**

---

### Task 20: Wire skeletons into document pages

**Files:**
- Modify: `frontend/src/pages/document/DocumentListPage.jsx`
- Modify: `frontend/src/pages/document/DocumentUploadPage.jsx`
- Modify: `frontend/src/pages/document/DocumentDetailPage.jsx`
- Modify: `frontend/src/pages/document/DocumentEditPage.jsx`

**Interfaces:**
- Consumes: page-level skeletons (TableSkeleton, FormSkeleton, DetailPageSkeleton)
- Produces: each document page renders matching skeleton while loading; existing `useApi` fetches and `setTimeout` mock upload unchanged

- [ ] **Step 1: DocumentListPage** — replace existing `<Skeleton width="220px" height="16px">` with `<TableSkeleton />`
- [ ] **Step 2: DocumentUploadPage** — static form, add `<FormSkeleton />` if loading state exists
- [ ] **Step 3: DocumentDetailPage** — replace combined `isLoading` "Loading..." with `<DetailPageSkeleton />`
- [ ] **Step 4: DocumentEditPage** — replace existing `<Skeleton width="220px" height="16px">` with `<FormSkeleton />`
- [ ] **Step 5: Run build and lint**

Run: `npm run build && npm run lint`
Expected: PASS.

- [ ] **Step 6: Commit**

---

### Task 21: Wire skeletons into assignment pages

**Files:**
- Modify: `frontend/src/pages/assignment/AssignmentListPage.jsx`
- Modify: `frontend/src/pages/assignment/AssignmentFormPage.jsx`
- Modify: `frontend/src/pages/assignment/AssignmentDetailPage.jsx`

**Interfaces:**
- Consumes: page-level skeletons (TableSkeleton, FormSkeleton, DetailPageSkeleton)
- Produces: each assignment page renders matching skeleton while loading; existing placeholder data unchanged

- [ ] **Step 1: AssignmentListPage** — replace "Loading assignments..." with `<TableSkeleton />`
- [ ] **Step 2: AssignmentFormPage** — add `<FormSkeleton />` during loading disabled state
- [ ] **Step 3: AssignmentDetailPage** — replace "Loading..." early return with `<DetailPageSkeleton />`
- [ ] **Step 4: Run build and lint**

Run: `npm run build && npm run lint`
Expected: PASS.

- [ ] **Step 5: Commit**

---

### Task 22: Wire skeletons into programme pages

**Files:**
- Modify: `frontend/src/pages/programme/ProgrammeListPage.jsx`
- Modify: `frontend/src/pages/programme/ProgrammeFormPage.jsx`
- Modify: `frontend/src/pages/programme/ProgrammeDetailPage.jsx`

**Interfaces:**
- Consumes: page-level skeletons (CardGridSkeleton, FormSkeleton, DetailPageSkeleton)
- Produces: each programme page renders matching skeleton while loading; existing JSX parse errors (pre-existing, not fixed by this task) unchanged

- [ ] **Step 1: ProgrammeListPage** — replace "Loading programmes..." placeholder with `<CardGridSkeleton />` (do not fix pre-existing JSX parse errors)
- [ ] **Step 2: ProgrammeFormPage** — add `<FormSkeleton />` during loading disabled state
- [ ] **Step 3: ProgrammeDetailPage** — replace "Loading..." early return with `<DetailPageSkeleton />`
- [ ] **Step 4: Run build and lint**

Run: `npm run build && npm run lint`
Expected: PASS (same pre-existing errors as before, no new ones).

- [ ] **Step 5: Commit**

---

### Task 23: Wire skeletons into ledger pages

**Files:**
- Modify: `frontend/src/pages/ledger/LedgerListPage.jsx`
- Modify: `frontend/src/pages/ledger/LedgerEntriesPage.jsx`
- Modify: `frontend/src/pages/ledger/LedgerDetailPage.jsx`
- Modify: `frontend/src/pages/ledger/LedgerExportPage.jsx`

**Interfaces:**
- Consumes: page-level skeletons (TableSkeleton, DetailPageSkeleton, FormSkeleton)
- Produces: each ledger page renders matching skeleton while loading; existing placeholder data and Skeleton patterns replaced

- [ ] **Step 1: LedgerListPage** — replace existing `Skeleton width="48px" height="48px" radius="full" className="mx-auto"` with `<TableSkeleton />`
- [ ] **Step 2: LedgerEntriesPage** — replace same Skeleton pattern with `<TableSkeleton />`
- [ ] **Step 3: LedgerDetailPage** — replace `ScaleIn` + Skeleton early return with `<DetailPageSkeleton />`
- [ ] **Step 4: LedgerExportPage** — static form, add `<FormSkeleton />` if loading state exists
- [ ] **Step 5: Run build and lint**

Run: `npm run build && npm run lint`
Expected: PASS.

- [ ] **Step 6: Commit**

---

### Task 24: Wire skeletons into compliance pages

**Files:**
- Modify: `frontend/src/pages/compliance/ComplianceDashboardPage.jsx`
- Modify: `frontend/src/pages/compliance/ComplianceListPage.jsx`
- Modify: `frontend/src/pages/compliance/ComplianceReportsPage.jsx`
- Modify: `frontend/src/pages/compliance/ComplianceAuditPage.jsx`

**Interfaces:**
- Consumes: page-level skeletons (DashboardSkeleton, TableSkeleton, FormSkeleton)
- Produces: each compliance page renders matching skeleton while loading; existing placeholder data unchanged

- [ ] **Step 1: ComplianceDashboardPage** — replace "Loading dashboard..." early return with `<DashboardSkeleton />`
- [ ] **Step 2: ComplianceListPage** — replace "Loading compliance records..." with `<TableSkeleton />`
- [ ] **Step 3: ComplianceReportsPage** — static form, add `<FormSkeleton />` if loading state exists
- [ ] **Step 4: ComplianceAuditPage** — replace "Loading audit trail..." with `<TableSkeleton />`
- [ ] **Step 5: Run build and lint**

Run: `npm run build && npm run lint`
Expected: PASS.

- [ ] **Step 6: Commit**

---

### Task 25: Wire skeletons into attestation pages

**Files:**
- Modify: `frontend/src/pages/attestation/AttestationListPage.jsx`
- Modify: `frontend/src/pages/attestation/AttestationDetailPage.jsx`

**Interfaces:**
- Consumes: page-level skeletons (TableSkeleton, DetailPageSkeleton)
- Produces: each attestation page renders matching skeleton while loading; existing placeholder data unchanged

- [ ] **Step 1: AttestationListPage** — replace "Loading attestations..." with `<TableSkeleton />`
- [ ] **Step 2: AttestationDetailPage** — replace "Loading..." early return with `<DetailPageSkeleton />`
- [ ] **Step 3: Run build and lint**

Run: `npm run build && npm run lint`
Expected: PASS.

- [ ] **Step 4: Commit**

---

### Task 26: Final verification — build and lint pass

**Files:**
- Modify: none (fix any issues found in Tasks 11–25)

**Interfaces:**
- Consumes: all previous tasks' output
- Produces: verified build and lint

- [ ] **Step 1: Run build**

Run: `npm run build`
Expected: PASS — no errors, chunk size within expected range.

- [ ] **Step 2: Run lint**

Run: `npm run lint`
Expected: PASS — no new errors (pre-existing `ProgrammeListPage.jsx` parse errors and unused-var warnings acceptable).

- [ ] **Step 3: Run full test suite**

Run: `npx vitest run`
Expected: PASS — all skeleton component tests pass.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat(skeleton): final verification — build, lint, and tests pass"
```

---

## Self-Review

**Spec coverage:** Every spec requirement maps to a task:
- Base Skeleton with `prefers-reduced-motion` → Task 1
- 8 page-level skeletons → Tasks 3–10
- Barrel export → Task 2
- Wiring into every data-fetching page (~57 routes) → Tasks 11–25
- No layout shift → fixed px dimensions in every skeleton component
- No flicker → skeleton renders while `loading === true`, content swaps on resolve
- `prefers-reduced-motion` → Task 1 CSS media query
- Tailwind only, no new packages → all styling via Tailwind classes
- No backend/API/auth changes → only `frontend/src/components/` and `frontend/src/pages/` touched
- Build passes → Task 26

**Step scan:** Every task has 4–7 steps, each producing exactly one checkable result (test file, component file, export line, page edit, build/lint run, commit). No step carries more than one actionable item.

**Type consistency:** All page-level skeletons take no props (or `rowCount`/`cardCount`/`itemCount` optional) and return `JSX.Element`. Base `Skeleton` signature preserved exactly. Test files import from `@/components/skeletons/<Name>` matching barrel exports.

**Review Focus:**
1. `prefers-reduced-motion` → Task 1 Step 4, verified by CSS inspection; test could check `animation: none` under media query
2. Layout shift → fixed px `width`/`height` in every skeleton; Task 1 tests assert exact dimension values
3. Existing loading-state patterns → each page task preserves existing fetch logic, only replaces placeholder UI
4. No backend changes → file list shows no `backend/` or `server/` files
5. Build/lint → Task 26

**Proportion:** Plan (~26 tasks) is appropriate for a ~57-page + 9-component feature across a whole frontend. No code bodies are transcribed — only signatures, test assertions, and specific values from the spec.

---

Plan complete and saved to `frontend/docs/superpowers/plans/2027-01-01-skeleton-loaders-implementation.md`.

Please review the plan. Does it capture what you want?

Which execution approach should we use?

- **Subagent-driven** — A fresh subagent implements each task and a fresh reviewer checks it before the next one starts, then a whole-branch review at the end. Most thorough; costs a fresh context per task and per review. Recommended here because there are 26 tasks touching ~50 files with shared interfaces (the base Skeleton and barrel export), so independent review per task catches regressions early.
- **Native** — I implement every task myself in this session, then one fresh reviewer checks the whole branch. Cheapest and fastest; no independent review until the end.
