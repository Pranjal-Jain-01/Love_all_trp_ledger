const express = require("express");

const router = express.Router();
const { authenticate } = require("../middleware/auth.middleware.js");
const { requireRole } = require("../middleware/role.middleware.js");

const {viewAssignedProgrammes , viewJobDetails} = require("../controllers/worker.controller");

router.use(authenticate);
router.use(requireRole("FIELD_WORKER"));

router.get('/assigned-programmes' , viewAssignedProgrammes);

router.get('/job-details/:jobCode' , viewJobDetails);

module.exports = router;
