const express = require("express");
const router = express.Router();
const {
  initializePrivateLedger,
  verifyBlockHash,
} = require("../ledger-prototype/block.service");
const { getDatabase: getEventDb } = require("../ledger-prototype/database");
const receiptService = require("../ledger-prototype/receipt.service");
const signatureService = require("../ledger-prototype/signature.service");
const { authenticate } = require("../middleware/auth.middleware");
const { requireRole } = require("../middleware/role.middleware");
const multer = require("multer");
const {
  authorizeMealEvidenceUpload,
  validateMealEvidenceContent,
  uploadMealEvidence,
} = require("../controllers/mealEvidence.controller");
const {
  ensureMealRecordAuthorizationTable,
  getMealRecordAuthorization,
  recordMealSubmission,
  recordMealDecision,
} = require("../ledger-prototype/mealRecordAuthorization.service");
const { findMealJob, resolveMealJob } = require("../ledger-prototype/mealJobRegistry");
const mealRecordLedger = require("../ledger-prototype/mealRecordLedger.service");
const mealRecordFundingProvenance = require("../ledger-prototype/mealRecordFundingProvenance.service");

const mealEvidenceUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    const allowedImageTypes = new Set([
      "image/jpeg",
      "image/png",
      "image/gif",
      "application/octet-stream",
    ]);
    if (!allowedImageTypes.has(file.mimetype)) {
      const error = new Error("Evidence must be a JPEG, PNG, or GIF image");
      error.code = "UNSUPPORTED_EVIDENCE_TYPE";
      return callback(error);
    }
    return callback(null, true);
  },
});

function handleMealEvidenceUploadError(error, req, res, next) {
  if (error?.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({ success: false, message: "Evidence file must not exceed 10 MB" });
  }
  if (error?.code === "UNSUPPORTED_EVIDENCE_TYPE") {
    return res.status(415).json({ success: false, message: error.message });
  }
  return next(error);
}

function requireActiveMembership(req, res, next) {
  if (req.user?.organisationMembershipStatus !== "ACTIVE" || !req.user.organisationId) {
    return res.status(403).json({
      success: false,
      message: "An active organisation membership is required",
    });
  }
  return next();
}

/**
 * Ledger Prototype - Receipt & Daily Block Hash endpoints.
 *
 * These endpoints serve prototype-only, simulated ledger data. They never
 * expose raw events, private salts, or any field-activity verification.
 * Receipts verify simulated ledger commitments; they do not attest to real-world activity.
 */

// Daily block hash: the most recent (final) block's hash for today, labeled simulated.
function getDailyBlockHash() {
  const ledgerDb = initializePrivateLedger();
  signatureService.initializeSignatureTable();
  const blocks = ledgerDb
    .prepare("SELECT * FROM ledger_blocks ORDER BY block_number DESC LIMIT 1")
    .all();

  if (!blocks.length) {
    return null;
  }

  const block = blocks[0];
  const blockHashCheck = verifyBlockHash(block.block_number, ledgerDb);
  const finalisationCheck = signatureService.checkFinalisationConditions(block.block_number);
  if (block.status !== signatureService.BLOCK_STATUS.FINAL || !finalisationCheck.canFinalise) {
    return null;
  }

  return {
    label: "Daily block hash (prototype, SIMULATED)",
    blockNumber: block.block_number,
    blockHash: block.block_hash,
    merkleRoot: block.merkle_root,
    eventCount: block.event_count,
    createdAt: block.created_at,
    simulated: true,
    blockHashValid: blockHashCheck.valid,
    note:
      "Prototype only. Labelled simulated; do not publish outside the prototype.",
  };
}

// GET /api/prototype-ledger/receipt/:eventId
router.get("/receipt/:eventId", (req, res) => {
  try {
    const receipt = receiptService.buildReceipt(req.params.eventId);
    if (!receipt) {
      return res.status(404).json({
        error: "Receipt not found",
        message: `No block contains event ${req.params.eventId}.`,
      });
    }
    return res.json(receipt);
  } catch (error) {
    return res.status(500).json({
      error: "Receipt generation failed",
      message: "Receipt verification could not complete safely."
    });
  }
});

// POST /api/prototype-ledger/receipt/verify
// Receipt-supplied verification keys are ignored; configured local public
// keys are loaded by the signature service.
router.post("/receipt/verify", (req, res) => {
  const result = receiptService.verifyReceipt(req.body?.receipt || req.body);
  return res.status(200).json(result);
});

// GET /api/prototype-ledger/daily-block-hash
router.get("/daily-block-hash", (req, res) => {
  try {
    const daily = getDailyBlockHash();
    if (!daily) {
      return res.status(404).json({
        error: "No daily block hash available",
        message: "No final, integrity-verified block is available for publication.",
      });
    }
    res.json(daily);
  } catch (error) {
    res
      .status(500)
      .json({ error: "Daily block hash lookup failed", message: error.message });
  }
});

// ---------------------------------------------------------------------------
// Meal Record endpoints (prototype, simulated)
// ---------------------------------------------------------------------------

// GET /api/prototype-ledger/meal-jobs/lookup?identifier=MEAL001|QR-MEAL001
router.get(
  "/meal-jobs/lookup",
  authenticate,
  requireRole("FIELD_WORKER"),
  requireActiveMembership,
  (req, res) => {
    const job = findMealJob(req.query.identifier);
    if (!job) {
      return res.status(404).json({
        simulated: true,
        error: "Job not found",
        message: "No active simulated meal job matches that job ID or QR value.",
      });
    }
    return res.json({ simulated: true, job });
  }
);

// Serialize operational fields for authenticated, scoped meal-record reads.
// Personal details and attribution are never part of this representation.
function serializeMealRecord(row) {
  return {
    recordId: row.record_id,
    jobId: row.job_id,
    qrCode: row.qr_code,
    time: row.time,
    location: row.location,
    mealCount: row.meal_count,
    photoAsset: row.photo_asset,
    approvalState: row.approval_state,
    ledgerCommitmentState: row.ledger_commitment_state || null,
    publicTotals: row.public_totals ? JSON.parse(row.public_totals) : null,
    correctionEligible: !!row.correction_eligible,
    erasureEligible: !!row.erasure_eligible,
    simulated: !!row.simulated,
    createdAt: row.created_at,
  };
}

// GET /api/prototype-ledger/meal-records
// Field workers see their own records; supervisors see their organisation's.
// Optional ?approvalState=pending|approved|rejected filter.
router.get(
  "/meal-records",
  authenticate,
  requireRole("FIELD_WORKER", "SUPERVISOR"),
  requireActiveMembership,
  (req, res) => {
  try {
    const db = getEventDb();
    ensureMealRecordAuthorizationTable(db);
    mealRecordLedger.ensureMealRecordCommitmentTable(db);
    const { approvalState } = req.query;
    if (approvalState) {
      if (!['pending', 'approved', 'rejected'].includes(approvalState)) {
        return res.status(400).json({
          error: "Invalid approval state",
          message: "approvalState must be one of: pending, approved, rejected",
        });
      }
    }

    const role = (req.user.organisationRole || req.user.role || "").toUpperCase();
    if (role === "SUPERVISOR") {
      // Recover durable commitments left pending by a prior process or failure.
      mealRecordLedger.reconcilePendingMealRecordCommitments(db, req.user.organisationId);
    }
    const scope = role === "FIELD_WORKER"
      ? "a.submitted_by_id = ? AND a.organisation_id = ?"
      : "a.organisation_id = ?";
    const params = role === "FIELD_WORKER"
      ? [req.user.id, req.user.organisationId]
      : [req.user.organisationId];
    const statusClause = approvalState ? " AND m.approval_state = ?" : "";
    if (approvalState) params.push(approvalState);
    const rows = db.prepare(
      `SELECT m.record_id, m.job_id, m.qr_code, m.time, m.location,
              m.meal_count, m.photo_asset, m.approval_state, m.public_totals,
              m.notes, m.correction_eligible, m.erasure_eligible, m.simulated,
              m.created_at, c.commitment_state AS ledger_commitment_state
       FROM meal_records AS m
       INNER JOIN meal_record_authorizations AS a ON a.record_id = m.record_id
       LEFT JOIN meal_record_ledger_commitments AS c ON c.record_id = m.record_id
       WHERE ${scope}${statusClause}
       ORDER BY m.time`
    ).all(...params);

    res.json({
      simulated: true,
      records: rows.map(serializeMealRecord),
      count: rows.length,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to list meal records", message: error.message });
  }
  }
);

// GET /api/prototype-ledger/meal-records/verified-impact
// Public aggregate only: no record-level or personal fields are returned.
router.get("/meal-records/verified-impact", (req, res) => {
  try {
    const db = getEventDb();
    ensureMealRecordAuthorizationTable(db);
    mealRecordLedger.ensureMealRecordCommitmentTable(db);
    const totals = db.prepare(
      `SELECT COUNT(*) AS record_count,
              COALESCE(SUM(m.meal_count), 0) AS meals_verified
       FROM meal_records AS m
       INNER JOIN meal_record_authorizations AS a ON a.record_id = m.record_id
       INNER JOIN meal_record_ledger_commitments AS c ON c.record_id = m.record_id
       WHERE m.approval_state = 'approved'
         AND a.submitted_by_id IS NOT NULL
         AND a.organisation_id IS NOT NULL
         AND a.reviewed_by_id IS NOT NULL
         AND a.decision = 'approved'
         AND c.commitment_state = 'committed'`
    ).get();
    res.json({
      simulated: true,
      verified: true,
      note:
        "Prototype aggregate. Only approved, attributed meal records committed to the prototype ledger are counted.",
      count: totals.record_count,
      totalMealsVerified: totals.meals_verified,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to get verified impact", message: error.message });
  }
});

// POST /api/prototype-ledger/meal-records
// Create a new meal record. Always created in 'pending' state — a field
// worker cannot self-approve. Server enforces required fields.
router.post("/meal-records", authenticate, requireRole("FIELD_WORKER"), requireActiveMembership, (req, res) => {
  try {
    const db = getEventDb();
    ensureMealRecordAuthorizationTable(db);
    const {
      recordId,
      jobId,
      qrCode,
      time,
      location,
      mealCount,
      notes,
    } = req.body;

    // Server-side validation of required fields
    if (typeof recordId !== 'string' || recordId.trim().length < 1 || recordId.trim().length > 100) {
      return res.status(400).json({ error: "Invalid field", message: "recordId must contain 1 to 100 characters" });
    }
    if (!jobId || typeof jobId !== 'string' || jobId.trim() === '') {
      return res.status(400).json({ error: "Missing required field", message: "jobId is required" });
    }
    const registeredJob = resolveMealJob(jobId, qrCode);
    if (!registeredJob) {
      return res.status(400).json({ error: "Invalid job", message: "jobId and QR value must identify the same active registered simulated job" });
    }
    if (typeof time !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/.test(time) || isNaN(new Date(time).getTime())) {
      return res.status(400).json({ error: "Invalid field", message: "time must be an ISO timestamp with an explicit timezone" });
    }
    if (typeof location !== 'string' || location.trim().length < 2 || location.trim().length > 160) {
      return res.status(400).json({ error: "Invalid field", message: "location must contain 2 to 160 characters" });
    }
    if (mealCount === undefined || mealCount === null || !Number.isInteger(mealCount) || mealCount < 0) {
      return res.status(400).json({ error: "Invalid field", message: "mealCount must be a non-negative integer" });
    }
    if (notes !== undefined && notes !== null && (typeof notes !== "string" || notes.length > 500)) {
      return res.status(400).json({ error: "Invalid field", message: "notes must be a string no longer than 500 characters" });
    }

    // Idempotency: reject duplicates
    const existing = db.prepare('SELECT record_id FROM meal_records WHERE record_id = ?').get(recordId);
    if (existing) {
      return res.status(409).json({ error: "Duplicate record", message: `Meal record ${recordId} already exists` });
    }

    const publicTotals = {
      mealsServed: mealCount,
      date: new Date(time).toISOString().split('T')[0],
    };

    const normalizedRecordId = recordId.trim();
    const submit = db.transaction(() => {
      db.prepare(
        `INSERT INTO meal_records (
          record_id, job_id, qr_code, time, location, meal_count,
          photo_asset, approval_state, personal_details, public_totals,
          notes, simulated
        ) VALUES (?, ?, ?, ?, ?, ?, NULL, 'pending', ?, ?, ?, 1)`
      ).run(
        normalizedRecordId,
        registeredJob.jobId,
        registeredJob.qrCode,
        time,
        location.trim(),
        mealCount,
        JSON.stringify({}),
        JSON.stringify(publicTotals),
        notes ? notes.trim() : null
      );
      recordMealSubmission(db, normalizedRecordId, req.user.id, req.user.organisationId);
    });
    submit.immediate();

    res.status(201).json({
      simulated: true,
      message: "Meal record created as pending — awaits supervisor approval before counting as verified impact.",
      recordId: normalizedRecordId,
      approvalState: 'pending',
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to create meal record", message: error.message });
  }
});

// POST /api/prototype-ledger/meal-records/:recordId/funding-provenance
// The schedule ID is only a selector. Financial lineage and eligibility are
// loaded and checked server-side against the authenticated organisation.
router.post(
  "/meal-records/:recordId/funding-provenance",
  authenticate,
  requireRole("FIELD_WORKER"),
  requireActiveMembership,
  async (req, res) => {
    try {
      const db = getEventDb();
      ensureMealRecordAuthorizationTable(db);
      mealRecordFundingProvenance.ensureMealRecordFundingProvenanceTable(db);

      const record = db.prepare(
        "SELECT approval_state FROM meal_records WHERE record_id = ?"
      ).get(req.params.recordId);
      const attribution = getMealRecordAuthorization(db, req.params.recordId);
      if (!record || record.approval_state !== "pending" || !attribution ||
          attribution.submitted_by_id !== req.user.id || attribution.organisation_id !== req.user.organisationId) {
        return res.status(409).json({
          success: false,
          code: "FIELD_EVENT_PROVENANCE_NOT_ELIGIBLE",
          message: "Only the submitting field worker can link provenance to their pending organisation event",
        });
      }

      const { resolveProcessedSimulatedDisbursement } = require("../services/fieldEventProvenance.service");
      const provenance = await resolveProcessedSimulatedDisbursement({
        disbursementScheduleId: req.body?.disbursementScheduleId,
        organisationId: req.user.organisationId,
      });
      const linked = mealRecordFundingProvenance.attachFundingProvenance(db, {
        recordId: req.params.recordId,
        actorUserId: req.user.id,
        organisationId: req.user.organisationId,
        provenance,
      });

      return res.status(201).json({
        success: true,
        recordId: linked.recordId,
        provenanceReference: linked.provenanceReference,
        provenanceHash: linked.provenanceHash,
        simulated: true,
      });
    } catch (error) {
      return res.status(error.statusCode || 500).json({
        success: false,
        code: error.code || "FIELD_EVENT_PROVENANCE_FAILED",
        message: error.statusCode ? error.message : "Field-event funding provenance could not be linked",
      });
    }
  }
);

// POST /api/prototype-ledger/meal-records/:recordId/evidence
// Field worker uploads a photo evidence file for a meal record.
// The image is uploaded to ImageKit and the returned URL is stored as
// photo_asset on the meal record. Approval state is NOT changed.
router.post(
  "/meal-records/:recordId/evidence",
  authenticate,
  requireRole("FIELD_WORKER"),
  requireActiveMembership,
  authorizeMealEvidenceUpload,
  mealEvidenceUpload.single("file"),
  handleMealEvidenceUploadError,
  validateMealEvidenceContent,
  uploadMealEvidence
);

// PATCH /api/prototype-ledger/meal-records/:recordId/approve
// Supervisor action: moves a pending record to 'approved'.
router.patch("/meal-records/:recordId/approve", authenticate, requireRole("SUPERVISOR"), requireActiveMembership, (req, res) => {
  try {
    const db = getEventDb();
    ensureMealRecordAuthorizationTable(db);
    mealRecordLedger.ensureMealRecordCommitmentTable(db);
    const decide = db.transaction(() => {
      const row = db.prepare(
        "SELECT id, record_id, time, meal_count, approval_state, photo_asset FROM meal_records WHERE record_id = ?"
      ).get(req.params.recordId);
      if (!row || !["pending", "approved"].includes(row.approval_state)) return { kind: "not-pending" };

      const attribution = getMealRecordAuthorization(db, req.params.recordId);
      if (!attribution) return { kind: "missing-attribution" };
      if (attribution.organisation_id !== req.user.organisationId) return { kind: "not-pending" };

      if (row.approval_state === "pending") {
        if (attribution.submitted_by_id === req.user.id) return { kind: "self-review" };
        if (!row.photo_asset) return { kind: "missing-evidence" };
        const result = db.prepare(
          "UPDATE meal_records SET approval_state = 'approved' WHERE record_id = ? AND approval_state = 'pending' AND photo_asset IS NOT NULL"
        ).run(req.params.recordId);
        if (result.changes === 0) return { kind: "not-pending" };

        recordMealDecision(db, req.params.recordId, req.user.id, "approved");
      } else if (attribution.decision !== "approved" || !attribution.reviewed_by_id) {
        return { kind: "not-pending" };
      } else if (!row.photo_asset) {
        return { kind: "missing-evidence" };
      }

      mealRecordLedger.createPendingMealRecordCommitment(db, row, attribution.organisation_id);
      return { kind: row.approval_state === "approved" ? "retry-approved" : "approved" };
    });
    const outcome = decide.immediate();

    if (outcome.kind === "self-review") {
      return res.status(403).json({ error: "Forbidden", message: "You cannot review your own meal record" });
    }
    if (outcome.kind === "missing-attribution") {
      return res.status(409).json({
        error: "Review unavailable",
        message: "This meal record has no authenticated submitter attribution and cannot be reviewed.",
      });
    }
    if (outcome.kind === "missing-evidence") {
      return res.status(409).json({
        error: "Evidence required",
        message: "A server-recorded photo evidence upload is required before approval.",
      });
    }
    if (outcome.kind === "not-pending") {
      return res.status(404).json({
        error: "Record not available for approval",
        message: "No eligible approved or pending meal record was found for this organisation.",
      });
    }

    mealRecordLedger.commitMealRecordLedger(db, req.params.recordId);
    res.json({
      simulated: true,
      message: "Meal record approved — now counts as verified impact.",
      recordId: req.params.recordId,
      approvalState: 'approved',
      ledgerCommitmentState: 'committed',
    });
  } catch (error) {
    if (error?.ledgerCommitmentPending) {
      return res.status(503).json({
        simulated: true,
        error: "Ledger commitment pending",
        message: "The meal record is approved, but its ledger commitment is not complete. Retry approval or refresh the supervisor review to resume safely.",
        approvalState: "approved",
        ledgerCommitmentState: "pending",
        retryable: true,
      });
    }
    res.status(500).json({ error: "Failed to approve meal record", message: error.message });
  }
});

// PATCH /api/prototype-ledger/meal-records/:recordId/reject
// Supervisor action: moves a pending record to 'rejected'.
router.patch("/meal-records/:recordId/reject", authenticate, requireRole("SUPERVISOR"), requireActiveMembership, (req, res) => {
  try {
    const db = getEventDb();
    ensureMealRecordAuthorizationTable(db);
    const decide = db.transaction(() => {
      const row = db.prepare(
        "SELECT approval_state FROM meal_records WHERE record_id = ?"
      ).get(req.params.recordId);
      if (!row || row.approval_state !== "pending") return { kind: "not-pending" };

      const attribution = getMealRecordAuthorization(db, req.params.recordId);
      if (!attribution) return { kind: "missing-attribution" };
      if (attribution.organisation_id !== req.user.organisationId) return { kind: "not-pending" };
      if (attribution.submitted_by_id === req.user.id) return { kind: "self-review" };

      const result = db.prepare(
        "UPDATE meal_records SET approval_state = 'rejected' WHERE record_id = ? AND approval_state = 'pending'"
      ).run(req.params.recordId);
      if (result.changes === 0) return { kind: "not-pending" };

      recordMealDecision(db, req.params.recordId, req.user.id, "rejected");
      return { kind: "rejected" };
    });
    const outcome = decide.immediate();

    if (outcome.kind === "self-review") {
      return res.status(403).json({ error: "Forbidden", message: "You cannot review your own meal record" });
    }
    if (outcome.kind === "missing-attribution") {
      return res.status(409).json({
        error: "Review unavailable",
        message: "This meal record has no authenticated submitter attribution and cannot be reviewed.",
      });
    }
    if (outcome.kind === "not-pending") {
      return res.status(404).json({
        error: "Record not found or not pending",
        message: `No pending meal record found with id ${req.params.recordId}`,
      });
    }

    res.json({
      simulated: true,
      message: "Meal record rejected — does not count as verified impact.",
      recordId: req.params.recordId,
      approvalState: 'rejected',
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to reject meal record", message: error.message });
  }
});

module.exports = router;
