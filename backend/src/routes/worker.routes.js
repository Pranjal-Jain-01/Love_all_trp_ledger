const express = require("express");

const router = express.Router();

const {viewAssignedProgrammes , viewJobDetails} = require("../controllers/worker.controller");

router.post('/viewAssignedProgrammes' , viewAssignedProgrammes);

router.post('/viewJobDetails' , viewJobDetails);

module.exports = router;
