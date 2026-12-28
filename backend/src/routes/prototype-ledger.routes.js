const express = require("express");
const router = express.Router();
const {
  initializePrivateLedger,
  getPrivateLedgerDb,
  getBlock,
  getBlockEvents,
  verifyBlockHash,
} = require("../ledger-prototype/block.service");
const {
  generateProofFromBlock,
  verifyMerkleProofAgainstRoot,
} = require("../ledger-prototype/merkleProof.service");
const { getEventById } = require("../ledger-prototype/eventRepository");
const { initializeDatabase: initEventDb, getDatabase: getEventDb } = require("../ledger-prototype/database");
const { authenticate } = require("../middleware/auth.middleware");
const { requireRole } = require("../middleware/role.middleware");
const upload = require("../middleware/upload.middleware");
const { uploadMealEvidence } = require("../controllers/mealEvidence.controller");

/**
 * Ledger Prototype - Receipt & Daily Block Hash endpoints.
 *
 * These endpoints serve prototype-only, simulated ledger data. They never
 * expose raw events, private salts, or any field-activity verification.
 * A receipt proves ledger inclusion of a simulated event only.
 */

// Find the block number that contains a given event
function findBlockNumberForEvent(eventId) {
  const ledgerDb = getPrivateLedgerDb();
  const row = ledgerDb
    .prepare("SELECT block_number FROM ledger_block_events WHERE event_id = ?")
    .get(eventId);
  return row ? row.block_number : null;
}

// Build a receipt for a simulated event: receipt ID, Merkle proof, block info.
function buildReceipt(eventId) {
  initEventDb();
  const ledgerDb = initializePrivateLedger();

  const blockNumber = findBlockNumberForEvent(eventId);
  if (!blockNumber) {
    return null;
  }

  // Public event representation only (no salt, no raw canonical JSON)
  const event = getEventById(eventId);
  if (!event) {
    return null;
  }

  const block = getBlock(blockNumber);
  const blockEvents = getBlockEvents(blockNumber);

  const proof = generateProofFromBlock(eventId, blockNumber, ledgerDb);

  // A verifier checks the Merkle proof against the block's stored root and
  // confirms the block hash is reproducible from its header. No salt or raw
  // event is needed - this proves ledger inclusion only.
  const proofCheck = verifyMerkleProofAgainstRoot(proof, block.merkle_root);
  const blockHashCheck = verifyBlockHash(blockNumber, ledgerDb);

  const receiptId = `RCPT-${eventId}-b${blockNumber}`;

  return {
    receiptId,
    eventId,
    simulated: true,
    verified: !!(
      proofCheck.valid && blockHashCheck.valid
    ),
    verificationNote:
      "Prototype only. Proves ledger inclusion of this simulated event; does not independently verify field activity or spending.",
    block: {
      blockNumber: block.block_number,
      blockVersion: block.block_version,
      createdAt: block.created_at,
      eventCount: block.event_count,
      merkleRoot: block.merkle_root,
      previousBlockHash: block.previous_block_hash,
      blockHash: block.block_hash,
      hashAlgorithm: block.hash_algorithm,
      pairingRule: block.pairing_rule,
      blockHashValid: blockHashCheck.valid,
    },
    eventsInBlock: blockEvents.map((e) => ({
      eventId: e.event_id,
      eventHash: e.event_hash,
      leafIndex: e.leaf_index,
    })),
    proof,
  };
}

// Daily block hash: the most recent (final) block's hash for today, labeled simulated.
function getDailyBlockHash() {
  const ledgerDb = initializePrivateLedger();
  const blocks = ledgerDb
    .prepare("SELECT * FROM ledger_blocks ORDER BY block_number DESC LIMIT 1")
    .all();

  if (!blocks.length) {
    return null;
  }

  const block = blocks[0];
  const blockHashCheck = verifyBlockHash(block.block_number, ledgerDb);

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
    const receipt = buildReceipt(req.params.eventId);
    if (!receipt) {
      return res.status(404).json({
        error: "Receipt not found",
        message: `No block contains event ${req.params.eventId}.`,
      });
    }
    res.json(receipt);
  } catch (error) {
    res.status(500).json({ error: "Receipt generation failed", message: error.message });
  }
});

// GET /api/prototype-ledger/daily-block-hash
router.get("/daily-block-hash", (req, res) => {
  try {
    const daily = getDailyBlockHash();
    if (!daily) {
      return res.status(404).json({
        error: "No daily block hash available",
        message: "No blocks found in the private ledger.",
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

// Serialize a meal record row for public consumption (personal_details kept,
// but the JSON blob is parsed back to an object).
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
    personalDetails: row.personal_details ? JSON.parse(row.personal_details) : null,
    publicTotals: row.public_totals ? JSON.parse(row.public_totals) : null,
    notes: row.notes,
    correctionEligible: !!row.correction_eligible,
    erasureEligible: !!row.erasure_eligible,
    simulated: !!row.simulated,
    createdAt: row.created_at,
  };
}

// GET /api/prototype-ledger/meal-records
// List all meal records. Optional ?approvalState=pending|approved|rejected filter.
router.get("/meal-records", (req, res) => {
  try {
    const db = getEventDb();
    const { approvalState } = req.query;
    let rows;
    if (approvalState) {
      if (!['pending', 'approved', 'rejected'].includes(approvalState)) {
        return res.status(400).json({
          error: "Invalid approval state",
          message: "approvalState must be one of: pending, approved, rejected",
        });
      }
      rows = db.prepare(
        "SELECT * FROM meal_records WHERE approval_state = ? ORDER BY time"
      ).all(approvalState);
    } else {
      rows = db.prepare("SELECT * FROM meal_records ORDER BY time").all();
    }
    res.json({
      simulated: true,
      records: rows.map(serializeMealRecord),
      count: rows.length,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to list meal records", message: error.message });
  }
});

// GET /api/prototype-ledger/meal-records/verified-impact
// Server-side enforcement: only records with approval_state = 'approved'
// are counted as verified impact. Pending and rejected records are excluded.
router.get("/meal-records/verified-impact", (req, res) => {
  try {
    const db = getEventDb();
    const rows = db.prepare(
      "SELECT * FROM meal_records WHERE approval_state = 'approved' ORDER BY time"
    ).all();
    const totalMeals = rows.reduce((sum, row) => sum + (row.meal_count || 0), 0);
    res.json({
      simulated: true,
      verified: true,
      note:
        "Server-side enforcement: only approval_state='approved' records appear as verified impact. Pending and rejected records are excluded and are never committed as verified events.",
      records: rows.map(serializeMealRecord),
      count: rows.length,
      totalMealsVerified: totalMeals,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to get verified impact", message: error.message });
  }
});

// POST /api/prototype-ledger/meal-records
// Create a new meal record. Always created in 'pending' state — a field
// worker cannot self-approve. Server enforces required fields.
router.post("/meal-records", (req, res) => {
  try {
    const db = getEventDb();
    const {
      recordId,
      jobId,
      qrCode,
      time,
      location,
      mealCount,
      photoAsset,
      personalDetails,
      notes,
    } = req.body;

    // Server-side validation of required fields
    if (!recordId || typeof recordId !== 'string' || recordId.trim() === '') {
      return res.status(400).json({ error: "Missing required field", message: "recordId is required" });
    }
    if (!jobId || typeof jobId !== 'string' || jobId.trim() === '') {
      return res.status(400).json({ error: "Missing required field", message: "jobId is required" });
    }
    if (!time || isNaN(new Date(time).getTime())) {
      return res.status(400).json({ error: "Invalid field", message: "time must be a valid timestamp" });
    }
    if (!location || typeof location !== 'string' || location.trim() === '') {
      return res.status(400).json({ error: "Missing required field", message: "location is required" });
    }
    if (mealCount === undefined || mealCount === null || !Number.isInteger(mealCount) || mealCount < 0) {
      return res.status(400).json({ error: "Invalid field", message: "mealCount must be a non-negative integer" });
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

    db.prepare(
      `INSERT INTO meal_records (
        record_id, job_id, qr_code, time, location, meal_count,
        photo_asset, approval_state, personal_details, public_totals,
        notes, simulated
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?, 1)`
    ).run(
      recordId.trim(),
      jobId.trim(),
      qrCode ? qrCode.trim() : null,
      time,
      location.trim(),
      mealCount,
      photoAsset ? photoAsset.trim() : null,
      JSON.stringify(personalDetails || {}),
      JSON.stringify(publicTotals),
      notes ? notes.trim() : null
    );

    res.status(201).json({
      simulated: true,
      message: "Meal record created as pending — awaits supervisor approval before counting as verified impact.",
      recordId,
      approvalState: 'pending',
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to create meal record", message: error.message });
  }
});

// POST /api/prototype-ledger/meal-records/:recordId/evidence
// Field worker uploads a photo evidence file for a meal record.
// The image is uploaded to ImageKit and the returned URL is stored as
// photo_asset on the meal record. Approval state is NOT changed.
router.post(
  "/meal-records/:recordId/evidence",
  authenticate,
  requireRole("field_worker"),
  upload.single("file"),
  uploadMealEvidence
);

// PATCH /api/prototype-ledger/meal-records/:recordId/approve
// Supervisor action: moves a pending record to 'approved'.
router.patch("/meal-records/:recordId/approve", (req, res) => {
  try {
    const db = getEventDb();
    const result = db.prepare(
      "UPDATE meal_records SET approval_state = 'approved' WHERE record_id = ? AND approval_state = 'pending'"
    ).run(req.params.recordId);

    if (result.changes === 0) {
      return res.status(404).json({
        error: "Record not found or not pending",
        message: `No pending meal record found with id ${req.params.recordId}`,
      });
    }

    res.json({
      simulated: true,
      message: "Meal record approved — now counts as verified impact.",
      recordId: req.params.recordId,
      approvalState: 'approved',
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to approve meal record", message: error.message });
  }
});

// PATCH /api/prototype-ledger/meal-records/:recordId/reject
// Supervisor action: moves a pending record to 'rejected'.
router.patch("/meal-records/:recordId/reject", (req, res) => {
  try {
    const db = getEventDb();
    const result = db.prepare(
      "UPDATE meal_records SET approval_state = 'rejected' WHERE record_id = ? AND approval_state = 'pending'"
    ).run(req.params.recordId);

    if (result.changes === 0) {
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
