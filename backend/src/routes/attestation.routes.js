const express = require("express");
const router = express.Router();
const { authenticate } = require("../middleware/auth.middleware");
const { requireRole } = require("../middleware/role.middleware");
const requireOrgAdmin = requireRole("ORG_ADMIN");
const attestationController = require("../controllers/attestation.controller");

router.use(authenticate);

router.get("/", requireOrgAdmin, attestationController.listAttestations);
router.post("/", requireOrgAdmin, attestationController.createAttestation);
router.get("/activity/:activityId", requireOrgAdmin, attestationController.getActivityAttestations);
router.get("/:id", requireOrgAdmin, attestationController.getAttestationById);
router.put("/:id", requireOrgAdmin, attestationController.updateAttestation);
router.delete("/:id", requireOrgAdmin, attestationController.deleteAttestation);
router.post("/:id/submit", requireOrgAdmin, attestationController.submitAttestation);
router.post("/:id/verify", requireOrgAdmin, attestationController.verifyAttestation);

module.exports = router;