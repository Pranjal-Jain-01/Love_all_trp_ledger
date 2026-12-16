
const express = require("express");

const {
  calculateGrantApplication
} = require("../controllers/grantApplication.controller");

const router = express.Router();

router.post("/calculate", calculateGrantApplication);

module.exports = router;
