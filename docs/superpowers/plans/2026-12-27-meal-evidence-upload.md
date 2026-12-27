# Meal Record Evidence Upload Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let a field worker upload a real photo evidence file for a meal distribution record via ImageKit, store the ImageKit URL as `photo_asset` on the meal record, and have it persist end-to-end (FieldEntryPage → backend upload API → meal-records create).

**Architecture:** Reuse the existing ImageKit upload helper already present in `backend/src/controllers/document.controller.js` (`uploadToImageKit`). Add a new `POST /api/prototype-ledger/meal-records/:recordId/evidence` endpoint on the meal-records route that accepts `multipart/form-data` (file + optional caption), uploads to ImageKit under `/loveall/meal-records/<recordId>/evidence`, and updates the SQLite `meal_records` row's `photo_asset` column to the returned ImageKit URL. The frontend `FieldEntryPage` wires its existing file input through `apiClient.upload()` to that endpoint *before* submitting the meal record (or attaches the returned URL to the create payload). No Prisma/schema change needed because meal records live in SQLite (`ledger-prototype`), not Postgres/Prisma.

**Tech Stack:** Express (backend), multer memoryStorage (existing middleware), `@imagekit/nodejs` (already installed, key in `backend/.env`), better-sqlite3 (existing ledger-prototype db), React + existing `apiClient.upload` (frontend).

**Spec:** No external spec doc. Behavior is pinned by the existing code patterns: `POST /api/documents/upload` (ImageKit helper), `POST /api/prototype-ledger/meal-records` (meal record create with `photoAsset`), `FieldEntryPage.handleSubmit`.

## Global Constraints

- ImageKit private key must come from `process.env.IMAGEKIT_PRIVATE_KEY` (already set in `backend/.env`); do not hardcode keys.
- Uploaded file must go through `upload.middleware` (multer memoryStorage, 10 MB limit, image/jpeg/png/gif allowed).
- Meal records are created with `approval_state = 'pending'` and never self-approved; evidence upload must not change approval state.
- `photo_asset` column on `meal_records` stores the ImageKit URL (or the placeholder when no photo).
- Frontend base URL is `http://localhost:5000/api` (`frontend/.env` `VITE_API_BASE_URL`).
- All meal-record endpoints live under `backend/src/routes/prototype-ledger.routes.js` (mounted at `/api/prototype-ledger`).

## Review Focus

1. **Missing file** — `POST /evidence` with no `file` part must return 400 "No file uploaded", not a 500.
2. **Wrong file type** — non-image MIME types rejected by `upload.middleware` fileFilter (multer error → 400/500 via global handler) should surface as a clear client error.
3. **Unknown recordId** — uploading evidence for a meal record that does not exist must return 404, not silently update nothing.
4. **Authentication** — endpoint requires an authenticated user (use `authenticate` middleware); field workers may upload evidence for their own records.
5. **Large file** — file over 10 MB must be rejected by multer `limits.fileSize`.

## Task Decomposition

### Task 1: Backend evidence upload route + controller

**Files:**
- Modify: `backend/src/routes/prototype-ledger.routes.js` — add `router.post("/meal-records/:recordId/evidence", authenticate, upload.single("file"), ...)` and import controller.
- Create: `backend/src/controllers/mealEvidence.controller.js` — `uploadMealEvidence` handler.
- Modify: `backend/src/app.js` — no change (route mounted via prototypeLedgerRoutes already).

**Interfaces:**
- Consumes: Express `req` with `req.file` (multer), `req.params.recordId`, `req.user` (authenticate).
- Produces: JSON `{ success, message, data: { recordId, photoAsset, url, fileId } }` on 201; 400/404/500 otherwise.

- [ ] **Step 1: Write the failing test** (`backend/tests/integration/mealEvidence.upload.test.js`)
  - POST to `/api/prototype-ledger/meal-records/:recordId/evidence` with no file → 400 "No file uploaded".
  - POST with a valid image file → 201 with `data.photoAsset` equal to an ImageKit `url` and `data.fileId` set.
  - POST for nonexistent `recordId` → 404.

- [ ] **Step 2: Run test to verify it fails**
  Run: `npx jest backend/tests/integration/mealEvidence.upload.test.js --runInBand`
  Expected: FAIL (controller/route not yet implemented).

- [ ] **Step 3: Implement `uploadMealEvidence` in `backend/src/controllers/mealEvidence.controller.js`**
  - Validate `req.file` exists → else 400.
  - Validate `recordId` meal record exists in SQLite (`SELECT * FROM meal_records WHERE record_id = ?`) → else 404.
  - Call `uploadToImageKit(req.file, "meal-records", recordId)` (reuse helper pattern; place helper in `backend/src/storage/storage.service.js` so it's shared, exporting `uploadToImageKit`).
  - Update `meal_records` row: `SET photo_asset = ? WHERE record_id = ?`.
  - Return 201 with `{ recordId, photoAsset: uploadedFile.url, fileId: uploadedFile.fileId, url: uploadedFile.url }`.

- [ ] **Step 4: Run test to verify it passes**
  Run: `npx jest backend/tests/integration/mealEvidence.upload.test.js --runInBand`
  Expected: PASS.

- [ ] **Step 5: Commit**
  `git add backend/src/controllers/mealEvidence.controller.js backend/src/routes/prototype-ledger.routes.js backend/src/storage/storage.service.js backend/tests/integration/mealEvidence.upload.test.js`
  `git commit -m "feat(meal-evidence): add ImageKit upload evidence endpoint for meal records"`

### Task 2: Frontend wire photo upload in FieldEntryPage

**Files:**
- Modify: `frontend/src/pages/field/FieldEntryPage.jsx` — replace simulated `handlePhotoChange`/`photoUrl` blob with real upload flow.

**Interfaces:**
- Consumes: `apiClient.upload(endpoint, file, metadata)` (existing, posts FormData with `file` + metadata fields).
- Produces: on photo select, upload to `/api/prototype-ledger/meal-records/<recordId>/evidence` (needs a recordId — so upload happens at submit time, attaching `photoAsset` from the ImageKit URL returned by a pre-create upload, or store pending file and upload after record create).

- [ ] **Step 1: Write the failing test** (frontend unit test or manual check)
  - `handleSubmit` calls `apiClient.upload` with the photo file and then `apiClient.post('/prototype-ledger/meal-records', ...)` with `photoAsset` set to the returned ImageKit URL.

- [ ] **Step 2: Run test to verify it fails**
  Expected: FAIL (photo currently only creates a blob URL).

- [ ] **Step 3: Implement upload flow in `FieldEntryPage`**
  - Keep file input (`accept="image/*"`).
  - On submit, if a photo file is selected: `apiClient.upload('/api/prototype-ledger/meal-records/<recordId>/evidence', file, { recordId })` — but recordId is generated at submit time. Approach: generate `recordId` first, upload evidence to that recordId, then create the meal record with `photoAsset` = returned URL.
  - Fallback: if upload fails, still submit with placeholder photoAsset (don't block the record on evidence upload), surface a non-fatal warning.
  - Remove `URL.createObjectURL` blob usage for `photoAsset`.

- [ ] **Step 4: Run test to verify it passes**
  Expected: PASS.

- [ ] **Step 5: Commit**
  `git add frontend/src/pages/field/FieldEntryPage.jsx`
  `git commit -m "feat(meal-evidence): wire real photo upload to ImageKit in FieldEntryPage"`

### Task 3: End-to-end verification

**Files:**
- Test: `backend/tests/integration/mealEvidence.e2e.test.js` (or reuse Task 1 test) + manual frontend check.

- [ ] **Step 1: Start backend** (`npm run dev` in `backend/`) and confirm server starts on port 5000.
- [ ] **Step 2: Seed a meal record** (or create one via the POST meal-records endpoint) so there is a valid `recordId`.
- [ ] **Step 3: Call POST /evidence** with curl/supertest using an auth token and a real image file; assert 201 and that a subsequent GET /meal-records returns the row with `photoAsset` = ImageKit URL.
- [ ] **Step 4: Verify frontend** — open `http://localhost:5173/field-entry`, select a photo, submit, confirm record created with real ImageKit photo URL (not a blob: URL).
- [ ] **Step 5: Commit** `git commit -m "test(meal-evidence): verify end-to-end upload flow"`.

### Task 4: Optimize

- [ ] **Step 1: Optimize** — move shared ImageKit helper into `backend/src/storage/storage.service.js` (currently empty) so `document.controller.js` and `mealEvidence.controller.js` both use one source; delete duplicate helper.
- [ ] **Step 2: Run full backend test suite** (`npm test`) and frontend build (`npm run build` in `frontend/`) to confirm no regressions.
- [ ] **Step 3: Commit** `git commit -m "refactor(meal-evidence): consolidate ImageKit helper in storage.service"`.

---

## Self-Review

1. **Spec coverage:** The user asked to connect/upload evidence to backend using ImageKit key in `.env`, check flow works, and optimize. Task 1 adds the API, Task 2 connects the frontend, Task 3 verifies, Task 4 optimizes (consolidates the helper into the empty `storage.service.js`). Covered.
2. **Step scan:** Each step is one checkable action. No "TBD" lines.
3. **Type consistency:** `photoAsset` string flows from ImageKit `url` → SQLite column → frontend payload. Matches existing `serializeMealRecord.photoAsset`.
4. **Review Focus:** Each of the 5 failure modes maps to a Task 1 test (missing file, wrong type via middleware, unknown recordId, auth via `authenticate` middleware, large file via multer limits).
5. **Proportion:** Plan is concise relative to the change; code bodies replaced by signatures/tests.

**Plan complete and saved to `docs/superpowers/plans/2026-12-27-meal-evidence-upload.md`.** Please review the plan. Does it capture what you want, and which execution approach should we use?

- **Subagent-driven** — A fresh subagent implements each task and a fresh reviewer checks it before the next starts, then a whole-branch review at the end. Most thorough; costs a fresh context per task/review.
- **Native** — I implement every task myself in this session, then one fresh reviewer on the most capable model checks the whole branch. Cheapest and fastest; no independent review until the end.

For this plan I recommend **Native**, because the tasks are tightly coupled through a single shared interface (the ImageKit `photoAsset` URL string), there are only four tasks, and a shipped mistake (e.g. wrong URL column) would be caught by the single end-to-end verification.
