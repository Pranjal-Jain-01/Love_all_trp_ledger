const express = require("express");
const router = express.Router();
const publicController = require("../controllers/public.controller");

// Public routes - no authentication required
router.get("/organisations", publicController.getPublicOrganisations);
router.get("/organisations/:id", publicController.getPublicOrganisationById);
router.get("/programmes", publicController.getPublicProgrammes);
router.get("/programmes/:id", publicController.getPublicProgrammeById);
router.get("/activities", publicController.getPublicActivities);
router.get("/activities/:id", publicController.getPublicActivityById);
router.get("/search", publicController.searchPublic);
router.get("/stats", publicController.getPublicStats);
router.get("/transparency-totals", publicController.getPublicTransparencyTotals);

module.exports = router;
