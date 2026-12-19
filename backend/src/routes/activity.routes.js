const { authenticate } = require("../middleware/auth.middleware");
const { requireRole } = require("../middleware/role.middleware");
const express = require("express");

const {
  // RESTful endpoints
  listActivities,
  getActivityById,
  createActivity,
  updateActivity,
  deleteActivity,
  submitForReview,
  getFeed,
  getUserActivities,
  getOrganisationActivities,
  bulkCreate,

  // Action-based endpoints (backward compatibility)
  createActivityAction,
  recordActivity,
  submitActivityForReview,
  viewPendingActivities,
  reviewEvidence,
  reviewActivity,
} = require("../controllers/activity.controller");

const router = express.Router();

// All activity routes require authentication
router.use(authenticate);

// RESTful Activity endpoints (frontend expects these)

// GET /activities - List activities with filters
router.get("/", listActivities);

// GET /activities/feed - Activity feed
router.get("/feed", getFeed);

// GET /activities/user/:userId - User activities
router.get("/user/:userId", getUserActivities);

// GET /activities/organisation/:orgId - Organisation activities
router.get("/organisation/:orgId", getOrganisationActivities);

// GET /activities/:id - Get activity by ID
router.get("/:id", getActivityById);

// POST /activities - Create activity (ORG_ADMIN)
router.post("/", requireRole("ORG_ADMIN"), createActivity);

// PUT /activities/:id - Update activity
router.put("/:id", updateActivity);

// DELETE /activities/:id - Delete activity
router.delete("/:id", deleteActivity);

// POST /activities/:id/submit - Submit for review
router.post("/:id/submit", submitForReview);

// POST /activities/bulk - Bulk create (ORG_ADMIN)
router.post("/bulk", requireRole("ORG_ADMIN"), bulkCreate);

// Action-based endpoints (backward compatibility)

// POST /activities/createActivity - Create activity (ORG_ADMIN)
router.post("/createActivity", requireRole("ORG_ADMIN"), createActivityAction);

// POST /activities/recordActivity - Record activity (FIELD_WORKER)
router.post("/recordActivity", requireRole("FIELD_WORKER"), recordActivity);

// POST /activities/submitActivityForReview - Submit for review
router.post("/submitActivityForReview", requireRole("FIELD_WORKER"), submitActivityForReview);

// POST /activities/viewPendingActivities - View pending (SUPERVISOR)
router.post("/viewPendingActivities", requireRole("SUPERVISOR"), viewPendingActivities);

// POST /activities/reviewEvidence - Review evidence (SUPERVISOR)
router.post("/reviewEvidence", requireRole("SUPERVISOR"), reviewEvidence);

// POST /activities/reviewActivity - Review activity (SUPERVISOR)
router.post("/reviewActivity", requireRole("SUPERVISOR"), reviewActivity);

module.exports = router;