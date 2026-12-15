const express = require("express");

const router = express.Router();

const {updateNgoProfile, registerOrganisation} = require("../controllers/organisation.controller");

router.post('/registerOrganisation', registerOrganisation);

router.post('/updateNgoProfile', updateNgoProfile);



// Register organisation
router.post(
    registerOrganisation,
    updateNgoProfile
);

module.exports = router;