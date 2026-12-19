const express = require("express");
const { authenticate } = require("../middleware/auth.middleware");
const { requireRole } = require("../middleware/role.middleware");

const router = express.Router();

const { viewEmployees, updateEmployeeRole, deactivateEmployeeAccount } = require("../controllers/employee.controller");

const requireOrgAdmin = requireRole("ORG_ADMIN");

// All employee routes require authentication and ORG_ADMIN role
router.use(authenticate, requireOrgAdmin);

router.get('/', viewEmployees);
router.patch('/:userId/role', updateEmployeeRole);
router.patch('/:userId/status', deactivateEmployeeAccount);

module.exports = router;