const { getDatabase: getEventDb } = require("../ledger-prototype/database");
const { uploadToImageKit } = require("../storage/storage.service");
const {
  ensureMealRecordAuthorizationTable,
  getMealRecordAuthorization,
} = require("../ledger-prototype/mealRecordAuthorization.service");

function getEvidenceEligibility(db, recordId, user) {
  const row = db.prepare(
    "SELECT approval_state, photo_asset FROM meal_records WHERE record_id = ?"
  ).get(recordId);
  const attribution = getMealRecordAuthorization(db, recordId);

  if (!row || !attribution ||
      attribution.submitted_by_id !== user.id ||
      attribution.organisation_id !== user.organisationId) {
    return { status: 404, message: "No eligible meal record found" };
  }
  if (row.approval_state !== "pending") {
    return { status: 409, message: "Evidence can only be uploaded while the meal record is pending" };
  }
  if (row.photo_asset) {
    return { status: 409, message: "Evidence already exists for this meal record" };
  }
  return { row, attribution };
}

function authorizeMealEvidenceUpload(req, res, next) {
  try {
    const db = getEventDb();
    ensureMealRecordAuthorizationTable(db);
    const eligibility = getEvidenceEligibility(db, req.params.recordId, req.user);
    if (eligibility.status) {
      return res.status(eligibility.status).json({ success: false, message: eligibility.message });
    }
    return next();
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to validate evidence ownership" });
  }
}

function detectImageMimeType(buffer) {
  if (!Buffer.isBuffer(buffer)) return null;
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "image/jpeg";
  }
  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) {
    return "image/png";
  }
  if (buffer.length >= 6 && ["GIF87a", "GIF89a"].includes(buffer.subarray(0, 6).toString("ascii"))) {
    return "image/gif";
  }
  return null;
}

function validateMealEvidenceContent(req, res, next) {
  if (!req.file) {
    return res.status(400).json({ success: false, message: "No file uploaded" });
  }

  const detectedType = detectImageMimeType(req.file.buffer);
  const declaredType = (req.file.mimetype || "").toLowerCase();
  const supportedDeclaredTypes = ["image/jpeg", "image/png", "image/gif", "application/octet-stream"];
  if (!detectedType || !supportedDeclaredTypes.includes(declaredType) ||
      (declaredType !== "application/octet-stream" && declaredType !== detectedType)) {
    return res.status(415).json({ success: false, message: "Evidence must contain a valid JPEG, PNG or GIF image" });
  }
  return next();
}

// POST /api/prototype-ledger/meal-records/:recordId/evidence
// Field worker uploads a photo evidence file for a meal record.
// The image is uploaded to ImageKit and the returned URL is stored as
// photo_asset on the meal record. Approval state is NOT changed.
async function uploadMealEvidence(req, res) {
  try {
    const { recordId } = req.params;
    const db = getEventDb();
    const eligibility = getEvidenceEligibility(db, recordId, req.user);
    if (eligibility.status) {
      return res.status(eligibility.status).json({ success: false, message: eligibility.message });
    }

    // Upload to ImageKit under /loveall/meal-records/<recordId>/evidence
    const uploadedFile = await uploadToImageKit(req.file, "meal-records", recordId, "evidence");

    // Recheck status, ownership and empty evidence slot after the network call.
    // This prevents a concurrent review or prior evidence from being overwritten.
    const result = db.prepare(
      `UPDATE meal_records SET photo_asset = ?
       WHERE record_id = ? AND approval_state = 'pending' AND photo_asset IS NULL
         AND EXISTS (
           SELECT 1 FROM meal_record_authorizations AS a
           WHERE a.record_id = meal_records.record_id
             AND a.submitted_by_id = ? AND a.organisation_id = ?
         )`
    ).run(uploadedFile.url, recordId, req.user.id, req.user.organisationId);
    if (result.changes !== 1) {
      return res.status(409).json({
        success: false,
        message: "The meal record changed during upload; evidence was not attached",
      });
    }

    return res.status(201).json({
      success: true,
      message: "Evidence uploaded successfully",
      data: {
        recordId,
        photoAsset: uploadedFile.url,
        url: uploadedFile.url,
        fileId: uploadedFile.fileId,
      },
    });
  } catch (error) {
    console.error("Upload meal evidence error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to upload evidence",
    });
  }
}

module.exports = {
  authorizeMealEvidenceUpload,
  validateMealEvidenceContent,
  uploadMealEvidence,
};
