# Phase 2: Field Capture and Supervisor Approval

## Simulated job registry

The prototype keeps its predefined meal jobs in the backend process memory. The registry is synthetic and is not a database table. Active mappings are `MEAL001` ↔ `QR-MEAL001` (Atria Community Kitchen) and `MEAL002` ↔ `QR-MEAL002` (Northside Community Hall). `MEAL003` ↔ `QR-MEAL003` is an inactive synthetic job and cannot be used. No worker or beneficiary information is included.

An authenticated, actively affiliated field worker can look up either identifier with:

```http
GET /api/prototype-ledger/meal-jobs/lookup?identifier=MEAL001
Authorization: Bearer <access-token>
```

The response contains only the matched job's ID, QR value, simulated description, location guidance, active flag, and simulation flag. Unknown and inactive values return `404`.

## Field capture and evidence

Use the Meal Distribution Entry page to look up a job ID or QR value, then enter local event date/time, location, a whole-number meal count, and a JPEG, PNG, or GIF photo. Job lookup and registry validation both occur on the server. The browser converts the local date/time to an ISO timestamp with an explicit UTC offset before submission. A created record starts `pending`; it is not verified impact.

The worker uploads the selected image through the authenticated evidence endpoint. A record is complete for review only after the server confirms the upload and records the returned evidence URL. If upload fails, the page retains the created record ID and offers retry for that same pending record. Approval is blocked until server-recorded evidence exists. The server retains the existing 10 MB limit and ImageKit upload integration.

The QR image control depends on browser `BarcodeDetector` and `createImageBitmap` support. It reports when those APIs are unavailable. Manual job ID or QR value lookup remains available without camera or scanner support; mobile browsers may offer a camera through the image capture control.

## Supervisor decisions and verified impact

Pending record details and the server-recorded evidence are visible only to an authenticated supervisor with active membership in the record's organisation. A supervisor may reject a pending record with or without evidence. Approval requires stored evidence. Both decisions are pending-only, and the submitter cannot review their own record.

Only approved records with trusted authenticated submitter and organisation attribution contribute to the aggregate `GET /api/prototype-ledger/meal-records/verified-impact`. Pending, rejected, and unattributed legacy records do not contribute. The aggregate contains totals only.

The page's role switch changes presentation for demonstration purposes. It does not change the authenticated server identity or grant supervisor permission. Supervisor actions require a real authenticated supervisor account with active organisation membership. All registry and example workflow data are simulated.
