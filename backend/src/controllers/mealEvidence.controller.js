const { getDatabase: getEventDb } = require("../ledger-prototype/database");
const { uploadToImageKit } = require("../storage/storage.service");

// POST /api/prototype-ledger/meal-records/:recordId/evidence
// Field worker uploads a photo evidence file for a meal record.
// The image is uploaded to ImageKit and the returned URL is stored as
// photo_asset on the meal record. Approval state is NOT changed.
async function uploadMealEvidence(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "No file uploaded" });
    }

    const { recordId } = req.params;

    const db = getEventDb();
    const existing = db.prepare("SELECT record_id FROM meal_records WHERE record_id = ?").get(recordId);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: `No meal record found with id ${recordId}`,
      });
    }

    // Upload to ImageKit under /loveall/meal-records/<recordId>/evidence
    const uploadedFile = await uploadToImageKit(req.file, "meal-records", recordId, "evidence");

    // Persist the ImageKit URL as the record's photo_asset
    db.prepare("UPDATE meal_records SET photo_asset = ? WHERE record_id = ?").run(
      uploadedFile.url,
      recordId
    );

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

module.exports = { uploadMealEvidence };
