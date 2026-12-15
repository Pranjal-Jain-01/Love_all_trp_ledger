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
const { authenticate } =require("../middleware/auth.middleware");
const {getMyOrganisation} = require("../controllers/organisation.controller");
const {updateEmployeeRole} = require("../controllers/employee.controller");
const {deactivateEmployeeAccount} = require("../controllers/employee.controller");



const { requireRole } = require("../middleware/role.middleware");
const upload = require("../middleware/upload.middleware");

const {uploadOrganisationRegistration}  = require("../controllers/organisationRegistration.controller");

router.post("/me/registrations",authenticate, requireRole("ORG_ADMIN"), upload.single("document"), uploadOrganisationRegistration);

router.get("/me",authenticate,requireRole("ORG_ADMIN"),getMyOrganisation);

router.patch("/me/employees/:userId/role",authenticate, requireRole("ORG_ADMIN"),updateEmployeeRole);


router.patch("/me/employees/:userId/status",authenticate, requireRole("ORG_ADMIN"),deactivateEmployeeAccount);

router.post("/register", authenticate, registerOrganisation );

module.exports = router;