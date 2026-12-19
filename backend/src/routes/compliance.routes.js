const express = require("express");
const router = express.Router();
const { authenticate } = require("../middleware/auth.middleware");
const { requireRole } = require("../middleware/role.middleware");
const requireOrgAdmin = requireRole("ORG_ADMIN");
const complianceController = require("../controllers/compliance.controller");

router.use(authenticate);

router.get("/", requireOrgAdmin, complianceController.listCompliance);
router.post("/", requireOrgAdmin, complianceController.createCompliance);
router.get("/dashboard", requireOrgAdmin, complianceController.getDashboard);
router.get("/report", requireOrgAdmin, complianceController.getReport);
router.get("/entity/:entityType/:entityId", requireOrgAdmin, complianceController.checkEntityCompliance);
router.get("/:id", requireOrgAdmin, complianceController.getComplianceById);
router.put("/:id", requireOrgAdmin, complianceController.updateCompliance);
router.delete("/:id", requireOrgAdmin, complianceController.deleteCompliance);

module.exports = router;