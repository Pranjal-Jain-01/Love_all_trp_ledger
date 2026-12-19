const { authenticate } = require("../middleware/auth.middleware");
const { requireRole } = require("../middleware/role.middleware");
const express = require("express");

const {
  listProgrammes,
  getProgrammeById,
  createProgramme,
  updateProgramme,
  deleteProgramme,
  publishProgramme,
  archiveProgramme,
  getProgrammeStats,
  duplicateProgramme,
} = require("../controllers/programme.controller");

const router = express.Router();

// All programme routes require authentication
router.use(authenticate);

// GET /api/programmes - List programmes for organisation
router.get("/", listProgrammes);

// GET /api/programmes/:id - Get programme by ID
router.get("/:id", getProgrammeById);

// POST /api/programmes - Create programme (ORG_ADMIN only)
router.post("/", requireRole("ORG_ADMIN"), createProgramme);

// PUT /api/programmes/:id - Update programme (ORG_ADMIN only)
router.put("/:id", requireRole("ORG_ADMIN"), updateProgramme);

// DELETE /api/programmes/:id - Delete programme (ORG_ADMIN only)
router.delete("/:id", requireRole("ORG_ADMIN"), deleteProgramme);

// POST /api/programmes/:id/publish - Publish programme (ORG_ADMIN only)
router.post("/:id/publish", requireRole("ORG_ADMIN"), publishProgramme);

// POST /api/programmes/:id/archive - Archive programme (ORG_ADMIN only)
router.post("/:id/archive", requireRole("ORG_ADMIN"), archiveProgramme);

// GET /api/programmes/:id/stats - Get programme statistics
router.get("/:id/stats", getProgrammeStats);

// POST /api/programmes/:id/duplicate - Duplicate programme (ORG_ADMIN only)
router.post("/:id/duplicate", requireRole("ORG_ADMIN"), duplicateProgramme);

module.exports = router;