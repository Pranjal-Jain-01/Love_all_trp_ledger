const express = require("express");
const router = express.Router();
const { authenticate } = require("../middleware/auth.middleware");
const { requireRole } = require("../middleware/role.middleware");
const requireOrgAdmin = requireRole("ORG_ADMIN");
const contributionController = require("../controllers/contribution.controller");

router.use(authenticate);

// Contribution routes
router.get("/", requireOrgAdmin, contributionController.listContributions);
router.post("/", requireOrgAdmin, contributionController.createContribution);

// Fund pool routes (must come before /:id)
router.get("/fund-pools", requireOrgAdmin, contributionController.listFundPools);
router.post("/fund-pools", requireOrgAdmin, contributionController.createFundPool);
router.get("/fund-pools/:id", requireOrgAdmin, contributionController.getFundPoolAllocations);
router.put("/fund-pools/:id", requireOrgAdmin, contributionController.updateFundPool);
router.delete("/fund-pools/:id", requireOrgAdmin, contributionController.deleteFundPool);
router.post(
  "/allocations/:allocationId/funding-source",
  requireOrgAdmin,
  contributionController.createFundingSourceFromAllocation
);

// Contribution ID routes (must come after specific routes)
router.get("/:id", requireOrgAdmin, contributionController.getContributionById);
router.put("/:id", requireOrgAdmin, contributionController.updateContribution);
router.delete("/:id", requireOrgAdmin, contributionController.deleteContribution);

module.exports = router;
