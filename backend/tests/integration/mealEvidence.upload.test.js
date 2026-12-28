// Mock auth middleware to bypass JWT verification in tests
jest.mock("../../src/middleware/auth.middleware", () => ({
  authenticate: (req, res, next) => {
    const actors = {
      "fake-token": { id: "test-user-id", organisationId: "test-org-id", organisationRole: "FIELD_WORKER", organisationMembershipStatus: "ACTIVE" },
      "other-worker-token": { id: "other-user-id", organisationId: "test-org-id", organisationRole: "FIELD_WORKER", organisationMembershipStatus: "ACTIVE" },
      "inactive-worker-token": { id: "test-user-id", organisationId: "test-org-id", organisationRole: "FIELD_WORKER", organisationMembershipStatus: "INACTIVE" },
      "other-org-worker-token": { id: "test-user-id", organisationId: "other-org-id", organisationRole: "FIELD_WORKER", organisationMembershipStatus: "ACTIVE" },
    };
    const token = req.get("Authorization")?.replace(/^Bearer\s+/i, "");
    req.user = actors[token];
    if (!req.user) return res.status(401).json({ success: false, message: "Authentication required" });
    next();
  },
}));

// Mock ImageKit upload to avoid network calls in unit tests
jest.mock("../../src/storage/storage.service.js", () => ({
  uploadToImageKit: jest.fn(() => ({
    url: "https://ik.imagekit.io/loveall/meal-records/evidence/abc123.jpg",
    fileId: "file-abc123",
    name: "meal-records-abc123.jpg",
    filePath:
      "/loveall/meal-records/MEAL-REC-TEST-001/evidence/meal-records-abc123.jpg",
  })),
}));

const express = require("express");
const request = require("supertest");
const { uploadToImageKit } = require("../../src/storage/storage.service");

const { getDatabase: getEventDb } = require("../../src/ledger-prototype/database");
const {
  initializeMealRecordsTable,
  clearAllMealRecords,
} = require("../../src/ledger-prototype/seedMealRecords");
const {
  ensureMealRecordAuthorizationTable,
  recordMealSubmission,
} = require("../../src/ledger-prototype/mealRecordAuthorization.service");

const prototypeLedgerRoutes = require("../../src/routes/prototype-ledger.routes");
const { createIsolatedDatabases } = require("../ledger-prototype/isolatedDatabases");
let isolatedDatabases;

const app = express();
app.use(express.json());
app.use("/api/prototype-ledger", prototypeLedgerRoutes);

const TEST_RECORD_ID = "MEAL-REC-TEST-001";

function seedTestRecord() {
  const db = getEventDb();
  db.prepare(`
    INSERT INTO meal_records (
      record_id, job_id, qr_code, time, location, meal_count,
      photo_asset, approval_state, personal_details, public_totals,
      notes, correction_eligible, erasure_eligible, simulated
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?, 0, 0, 1)
  `).run(
    TEST_RECORD_ID,
    "JOB-TEST-001",
    "QR-TEST-001",
    "2026-12-20T10:00:00.000Z",
    "Test Kitchen",
    50,
    null,
    JSON.stringify({ contactName: "Test" }),
    JSON.stringify({ mealsServed: 50, date: "2026-12-20" }),
    "Test notes"
  );
  recordMealSubmission(db, TEST_RECORD_ID, "test-user-id", "test-org-id");
}

const VALID_JPEG = Buffer.from([0xff, 0xd8, 0xff, 0x00, 0x01, 0xff, 0xd9]);

beforeAll(() => {
  isolatedDatabases = createIsolatedDatabases();
});

beforeEach(() => {
  initializeMealRecordsTable();
  ensureMealRecordAuthorizationTable(getEventDb());
  clearAllMealRecords();
  seedTestRecord();
});

afterAll(() => {
  let resetError;
  try {
    if (isolatedDatabases) clearAllMealRecords();
  } catch (error) {
    resetError = error;
  } finally {
    try {
      if (isolatedDatabases) isolatedDatabases.closeAndRemove();
    } catch (cleanupError) {
      if (!resetError) throw cleanupError;
      resetError.cleanupErrors = [...(resetError.cleanupErrors || []), cleanupError];
    }
  }
  if (resetError) throw resetError;
});

describe("Meal Evidence Upload API", () => {
  const { uploadToImageKit } = require("../../src/storage/storage.service");

  beforeEach(() => {
    uploadToImageKit.mockClear();
  });

  test("should return 400 when no file is uploaded", async () => {
    const response = await request(app)
      .post(`/api/prototype-ledger/meal-records/${TEST_RECORD_ID}/evidence`)
      .set("Authorization", "Bearer fake-token")
      .send({});

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe("No file uploaded");
  });

  test("should return 404 for nonexistent record", async () => {
    const response = await request(app)
      .post("/api/prototype-ledger/meal-records/NONEXISTENT-RECORD/evidence")
      .set("Authorization", "Bearer fake-token")
      .attach("file", Buffer.from("fake image data"), "test.jpg");

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
  });

  test("should upload evidence and store photo_asset URL", async () => {
    uploadToImageKit.mockReturnValue({
      url: "https://ik.imagekit.io/loveall/meal-records/evidence/abc123.jpg",
      fileId: "file-abc123",
      name: "meal-records-abc123.jpg",
      filePath:
        "/loveall/meal-records/MEAL-REC-TEST-001/evidence/meal-records-abc123.jpg",
    });

    const response = await request(app)
      .post(`/api/prototype-ledger/meal-records/${TEST_RECORD_ID}/evidence`)
      .set("Authorization", "Bearer fake-token")
      .attach("file", VALID_JPEG, "test.jpg");

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.recordId).toBe(TEST_RECORD_ID);
    expect(response.body.data.photoAsset).toBe(
      "https://ik.imagekit.io/loveall/meal-records/evidence/abc123.jpg"
    );
    expect(response.body.data.fileId).toBe("file-abc123");

    // Verify the photo_asset was persisted in the DB
    const db = getEventDb();
    const row = db.prepare(
      "SELECT photo_asset FROM meal_records WHERE record_id = ?"
    ).get(TEST_RECORD_ID);
    expect(row.photo_asset).toBe(
      "https://ik.imagekit.io/loveall/meal-records/evidence/abc123.jpg"
    );
  });

  test("should call uploadToImageKit with correct arguments", async () => {
    await request(app)
      .post(`/api/prototype-ledger/meal-records/${TEST_RECORD_ID}/evidence`)
      .set("Authorization", "Bearer fake-token")
      .attach("file", VALID_JPEG, "test.jpg");

    expect(uploadToImageKit).toHaveBeenCalledTimes(1);
    const call = uploadToImageKit.mock.calls[0];
    expect(call[0]).toMatchObject({ originalname: "test.jpg" });
    expect(call[1]).toBe("meal-records");
    expect(call[2]).toBe(TEST_RECORD_ID);
    expect(call[3]).toBe("evidence");
  });

  test("rejects evidence upload by another field worker", async () => {
    const response = await request(app)
      .post(`/api/prototype-ledger/meal-records/${TEST_RECORD_ID}/evidence`)
      .set("Authorization", "Bearer other-worker-token")
      .attach("file", VALID_JPEG, "test.jpg");

    expect(response.status).toBe(404);
    expect(uploadToImageKit).not.toHaveBeenCalled();
  });

  test("rejects evidence upload for inactive membership", async () => {
    const response = await request(app)
      .post(`/api/prototype-ledger/meal-records/${TEST_RECORD_ID}/evidence`)
      .set("Authorization", "Bearer inactive-worker-token")
      .attach("file", VALID_JPEG, "test.jpg");

    expect(response.status).toBe(403);
    expect(uploadToImageKit).not.toHaveBeenCalled();
  });

  test("rejects evidence upload from another organisation", async () => {
    const response = await request(app)
      .post(`/api/prototype-ledger/meal-records/${TEST_RECORD_ID}/evidence`)
      .set("Authorization", "Bearer other-org-worker-token")
      .attach("file", VALID_JPEG, "test.jpg");

    expect(response.status).toBe(404);
    expect(uploadToImageKit).not.toHaveBeenCalled();
  });

  test.each(["approved", "rejected"])("rejects evidence upload for a %s record", async (status) => {
    getEventDb().prepare("UPDATE meal_records SET approval_state = ? WHERE record_id = ?").run(status, TEST_RECORD_ID);
    const response = await request(app)
      .post(`/api/prototype-ledger/meal-records/${TEST_RECORD_ID}/evidence`)
      .set("Authorization", "Bearer fake-token")
      .attach("file", VALID_JPEG, "test.jpg");

    expect(response.status).toBe(409);
    expect(uploadToImageKit).not.toHaveBeenCalled();
  });

  test("rejects files whose content is not an image even when named as JPEG", async () => {
    const response = await request(app)
      .post(`/api/prototype-ledger/meal-records/${TEST_RECORD_ID}/evidence`)
      .set("Authorization", "Bearer fake-token")
      .attach("file", Buffer.from("not an image"), "spoofed.jpg");

    expect(response.status).toBe(415);
    expect(uploadToImageKit).not.toHaveBeenCalled();
  });

  test("rejects unsupported declared MIME types without saving evidence", async () => {
    const response = await request(app)
      .post(`/api/prototype-ledger/meal-records/${TEST_RECORD_ID}/evidence`)
      .set("Authorization", "Bearer fake-token")
      .attach("file", Buffer.from("synthetic text payload"), {
        filename: "evidence.txt",
        contentType: "text/plain",
      });

    expect(response.status).toBe(415);
    expect(uploadToImageKit).not.toHaveBeenCalled();
    expect(getEventDb().prepare("SELECT photo_asset FROM meal_records WHERE record_id = ?").get(TEST_RECORD_ID).photo_asset).toBeNull();
  });

  test("rejects evidence larger than 10 MB without saving evidence", async () => {
    const oversizedJpeg = Buffer.alloc((10 * 1024 * 1024) + 1);
    oversizedJpeg.set([0xff, 0xd8, 0xff, 0x00, 0x01, 0xff, 0xd9]);
    const response = await request(app)
      .post(`/api/prototype-ledger/meal-records/${TEST_RECORD_ID}/evidence`)
      .set("Authorization", "Bearer fake-token")
      .attach("file", oversizedJpeg, { filename: "oversized.jpg", contentType: "image/jpeg" });

    expect(response.status).toBe(413);
    expect(uploadToImageKit).not.toHaveBeenCalled();
    expect(getEventDb().prepare("SELECT photo_asset FROM meal_records WHERE record_id = ?").get(TEST_RECORD_ID).photo_asset).toBeNull();
  });

  test("does not replace existing evidence", async () => {
    getEventDb().prepare("UPDATE meal_records SET photo_asset = ? WHERE record_id = ?")
      .run("https://example.test/existing.jpg", TEST_RECORD_ID);
    const response = await request(app)
      .post(`/api/prototype-ledger/meal-records/${TEST_RECORD_ID}/evidence`)
      .set("Authorization", "Bearer fake-token")
      .attach("file", VALID_JPEG, "test.jpg");

    expect(response.status).toBe(409);
    expect(uploadToImageKit).not.toHaveBeenCalled();
    expect(getEventDb().prepare("SELECT photo_asset FROM meal_records WHERE record_id = ?").get(TEST_RECORD_ID).photo_asset)
      .toBe("https://example.test/existing.jpg");
  });

  test("does not attach evidence if the record is approved while ImageKit upload is in flight", async () => {
    uploadToImageKit.mockImplementationOnce(async () => {
      getEventDb().prepare("UPDATE meal_records SET approval_state = 'approved' WHERE record_id = ?")
        .run(TEST_RECORD_ID);
      return { url: "https://ik.imagekit.io/loveall/late.jpg", fileId: "late-file" };
    });

    const response = await request(app)
      .post(`/api/prototype-ledger/meal-records/${TEST_RECORD_ID}/evidence`)
      .set("Authorization", "Bearer fake-token")
      .attach("file", VALID_JPEG, "test.jpg");

    expect(response.status).toBe(409);
    expect(getEventDb().prepare("SELECT photo_asset FROM meal_records WHERE record_id = ?").get(TEST_RECORD_ID).photo_asset).toBeNull();
  });
});
