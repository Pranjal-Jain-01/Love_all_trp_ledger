# Skeleton Loaders Across the Entire Frontend — Design Doc

**Topic:** Implement skeleton loaders across the entire LoveAll Transparency Ledger frontend
**Date:** 2027-01-01
**Approach selected:** Approach 1 (extend existing base `Skeleton` + page-level skeletons)
**Status:** Pending user approval — nothing builds until approved

---

## Intent and the why

The LoveAll Transparency Ledger frontend has ~57 routed pages across admin, finance, field, verifier, supervisor, public, organisation, activity, contribution, disbursement, document, assignment, programme, ledger, compliance, and attestation sections. Loading states are inconsistent: some pages use inline `<Skeleton />`, some use `setTimeout` mock loaders, some show bare "Loading…" text, and some fetch data with no visible loading state at all. This creates flicker, layout shift, and an unpolished feel.

The intent: deliver a cohesive, reusable skeleton-loading system so every data-fetching page shows a skeleton that matches its real layout while data loads — no layout shift, no flicker, respects `prefers-reduced-motion`, Tailwind only, no new packages.

---

## Goals

1. One reusable base `Skeleton` component (enhanced from existing `components/animations/Skeleton.jsx`) supporting width, height, radius, className, and `prefers-reduced-motion`.
2. Eight page-level skeleton components: `DashboardSkeleton`, `TableSkeleton`, `CardGridSkeleton`, `FormSkeleton`, `DetailPageSkeleton`, `ProfileSkeleton`, `ChartSkeleton`, `ActivityListSkeleton`.
3. Each page-level skeleton mirrors its real page's actual structure (stat rows, table column widths, card grids, form fields, detail sections, charts, activity lists) — not a generic gray box.
4. Apply matching skeleton loading states to every data-fetching page (~57 routes).
5. Integrate with existing loading states (useApi `loading`, manual `useState(true)`, auth/context `loading`) without breaking existing functionality.
6. No layout shift: skeleton dimensions fixed to match rendered content.
7. No flicker: skeletons render immediately while data fetches; content swaps in on resolve.
8. Respect `prefers-reduced-motion`: shimmer animation frozen when reduced motion is requested.
9. Dark/light surface compatible (tailwind `darkMode: 'class'`).
10. Tailwind only; no new packages; no backend changes.

## Non-goals

- No backend, API, route, or auth changes.
- No redesign of existing pages (skeletons only replace loading states; rendered content is untouched).
- No new dependencies.
- No testing library setup (build verification via `npm run build` and `oxlint`).

## Anti-goals (what would make this a failure even if technically working)

- A generic `<Skeleton />` on every page regardless of layout (violates "match skeletons to actual page layouts").
- Layout shift when content replaces skeleton (fixed dimensions required).
- Shimmer animation running under `prefers-reduced-motion`.
- Broken existing pages or navigation after the change.
- Any change to API URLs, methods, payloads, or auth logic.

---

## Constraints

- Reuse existing project architecture: base `Skeleton` at `components/animations/Skeleton.jsx`, animations barrel at `components/animations/index.js`, Tailwind config with design tokens already defined (primary `#B84A27`, umber `#2C221E`, surface `#FAF7F2`, outline-variant `#E6DDD0`, surface-container-low `#F3EDE4`, fonts Lora/Plus Jakarta Sans/JetBrains Mono, `animate-shimmer` keyframe).
- Tailwind only; no new packages.
- `prefers-reduced-motion` respected via `@media (prefers-reduced-motion: reduce)` overriding `animate-shimmer`.
- No layout shift: skeleton block dimensions fixed (px values matching real content).
- No backend changes; strict scope per task spec.
- Build must pass (`npm run build`, previously passing at 93 modules / 948kB).
- oxlint must pass (except 2 pre-existing parse errors in `ProgrammeListPage.jsx`, unrelated to this task).

---

## Approaches considered

| Approach | Summary | Trade-off | Decision |
|----------|---------|-----------|----------|
| **1. Extend existing base Skeleton + page-level skeletons in `components/skeletons/`** (chosen) | Enhance `components/animations/Skeleton.jsx` with `prefers-reduced-motion` and fixed defaults. Add 8 page-level skeletons under new `components/skeletons/`. Wire into every data-fetching page. | Base lives under `animations/` (slightly loose categorization) but zero duplication, minimal risk, builds on tested `animate-shimmer` keyframe. | ✅ Selected |
| 2. New canonical base in `components/ui/Skeleton.jsx` | Create new base + page skeletons under `components/ui/`; migrate existing inline usages. | Cleaner folder semantics, but parallel base component + migration risk to pages already using `animations/Skeleton`. | Not selected |
| 3. Inline only (rejected) | Add inline `<Skeleton />` where missing; no page-level components. | Smallest diff but fails explicit requirement for 8 page-level skeletons matched to real layouts. | Not selected |

---

## How it gets built (decided parts)

### 1. Enhanced base `Skeleton` (`components/animations/Skeleton.jsx`)

Keep the existing component signature (`width`, `height`, `radius`, `className`) and add:
- `prefers-reduced-motion`: shimmer `animation` removed via CSS media query (`@media (prefers-reduced-motion: reduce) { .animate-shimmer { animation: none !important; } }`). Added as a small inline `<style>` block or a dedicated CSS module imported once.
- Default dimensions keep current defaults (`width="100%"`, `height="16px"`, `radius="4px"`).
- Background stays the soft neutral gradient `#f3ede4` → `#e6ddd0` → `#f3ede4` at `backgroundSize: 200% 100%` with `animate-shimmer`.
- No inline style changes to existing behavior; pages already using `Skeleton` continue unchanged.

### 2. Page-level skeleton components (`components/skeletons/`)

Each skeleton is a fixed-layout shell that mirrors its real page:

| Skeleton | Mirrors page(s) | Key blocks |
|----------|----------------|------------|
| `DashboardSkeleton` | PublicDashboardPage, FieldDashboardPage, VerifierDashboardPage, AdminDashboardPage, FinanceDashboardPage, ComplianceDashboardPage | Top stat row (4-5 stat skeletons), chart placeholder, activity/recent list skeleton |
| `TableSkeleton` | ActivityListPage, DisbursementListPage, DocumentListPage, OrganisationListPage, PublicLedgerPage, VerifierCentrePage, SupervisorVerificationQueue | Table header row + N row skeletons with cell widths matching real columns |
| `CardGridSkeleton` | PublicGrantsPage, PublicProgrammesPage, AdminOrganisationsPage, AdminActivitiesPage | Grid of card skeletons (image + title + body lines) |
| `FormSkeleton` | FieldEntryPage, FieldSubmitActivityPage, OrganisationFormPage, ContributionFormPage, AssignmentFormPage, ProgrammeFormPage, DocumentEditPage | Label + input skeletons arranged as real form |
| `DetailPageSkeleton` | ContributionDetailPage, DisbursementDetailPage, DocumentDetailPage, ProgrammeDetailPage, AttestationDetailPage, OrganisationDetailPage | Header + meta row + section skeletons |
| `ProfileSkeleton` | AdminUsersPage, AdminEmployeesPage, OrganisationMembersPage | Avatar skeleton + name/role/email lines |
| `ChartSkeleton` | AdminAnalyticsPage, PublicDashboardPage | Single chart placeholder block (rectangle with optional label lines) |
| `ActivityListSkeleton` | PublicDashboardPage, FieldSubmissionsPage, AdminActivitiesPage | List of activity item skeletons (avatar + title + time + status) |

### 3. Wiring into pages

For each data-fetching page, replace the existing loading state's placeholder text/spinner/inline skeleton with the matching page-level skeleton, wrapped so it renders while `loading === true` and unmounts (or content shows) when data resolves.

Loading patterns per page (from recon):
- Real fetch + early return: replace early return content with page skeleton.
- Real fetch + inline conditional: replace inline fallback with page skeleton.
- setTimeout mock + Skeleton early return: replace inline skeleton with page skeleton.
- Static pages: no change (not data-fetching).
- Auth/context loading: ProtectedRoute already returns `null` while `AuthContext.loading`; no page skeleton needed there.

### 4. No-layout-shift guarantee

Each skeleton uses fixed `width`/`height` values in px that match the real rendered content's dimensions, so the content box doesn't resize when data swaps in. Page-level skeletons use `min-height` on containers where content height varies.

### 5. Dark/light surface compatibility

Tailwind `darkMode: 'class'` is used. Skeleton surfaces use neutral shimmer colors (`#F0E9DC` base, `#E8E0D4` highlight) that work in both themes; if a page sets a dark wrapper, skeleton radii/sizes remain consistent.

### 6. Exports

- `components/skeletons/index.js` — barrel exporting all 8 page-level skeletons.
- Optionally re-export base `Skeleton` from `components/index.js` if not already present.

---

## What's left to the builder

- Exact px dimensions per page-level skeleton (to match each real page's layout — determined by reading each page's JSX during implementation).
- Which specific loading-state occurrence per page gets replaced (some pages have multiple fetches).
- Confirming each page still builds and renders correctly after skeleton substitution.
- Running `npm run build` and `oxlint` to verify no regressions.

---

## Verification

- `npm run build` passes with no new errors.
- `oxlint` passes (except pre-existing `ProgrammeListPage.jsx` parse errors).
- No backend files touched.
- No API URLs/methods/payloads changed.
- No auth logic changed.
- `prefers-reduced-motion` freezes shimmer (verifiable via DevTools or inspecting the CSS media query).

---

## Approval

This design doc covers the approach (Approach 1, already selected), the how, goals, constraints, and what's left to the builder. Nothing builds until you approve it. Please confirm approval or request changes.
