const express = require("express");
const { authenticate } = require("../middleware/auth.middleware");
const { requireRole } = require("../middleware/role.middleware");
const controller = require("../controllers/poolExpense.controller");

const router = express.Router();

// The public response intentionally omits descriptions, evidence references,
// uploader identity, and file URLs.
router.get("/public", controller.getPublicTraceability);

router.use(authenticate);
router.use(requireRole("ORG_ADMIN"));
router.get("/", controller.listOrganisationExpenses);
router.post("/", controller.createExpense);
router.post("/:id/evidence", controller.attachEvidence);

module.exports = router;
