const express = require("express");
const router = express.Router();
const { authenticate } = require("../middleware/auth.middleware");
const { requireRole } = require("../middleware/role.middleware");
const requireOrgAdmin = requireRole("ORG_ADMIN");
const disbursementController = require("../controllers/disbursement.controller");

router.use(authenticate);

router.get("/", requireOrgAdmin, disbursementController.listDisbursements);
router.post("/", requireOrgAdmin, disbursementController.createDisbursement);
router.get("/upcoming", requireOrgAdmin, disbursementController.getUpcoming);
router.get("/export", requireOrgAdmin, disbursementController.exportDisbursements);
router.get("/:id", requireOrgAdmin, disbursementController.getDisbursementById);
router.put("/:id", requireOrgAdmin, disbursementController.updateDisbursement);
router.delete("/:id", requireOrgAdmin, disbursementController.deleteDisbursement);
router.post("/:id/process", requireOrgAdmin, disbursementController.processDisbursement);
router.post("/:id/cancel", requireOrgAdmin, disbursementController.cancelDisbursement);

module.exports = router;