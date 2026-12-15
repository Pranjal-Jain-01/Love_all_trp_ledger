const express = require("express");

const router = express.Router();

const {registerOrganisation} = require("../controllers/organisation.controller");

const { authenticate } =require("../middleware/auth.middleware");

// Register organisation
router.post(
    "/register",
    authenticate,
    registerOrganisation
);

module.exports = router;