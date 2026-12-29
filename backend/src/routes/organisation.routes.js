const { authenticate } = require("../middleware/auth.middleware");
const { requireRole } = require("../middleware/role.middleware");
const upload = require("../middleware/upload.middleware");
const express = require("express");

const {
  registerOrganisation,
  getMyOrganisation,
  listOrganisations,
  getOrganisationById,
  updateOrganisation,
  deleteOrganisation,
  getOrganisationMembers,
  addOrganisationMember,
  updateOrganisationMember,
  removeOrganisationMember,
  getOrganisationSettings,
  updateOrganisationSettings,
  acceptInvitation
} = require("../controllers/organisation.controller");

const { uploadOrganisationRegistration } = require("../controllers/organisationRegistration.controller");

const router = express.Router();

// Public endpoints (no auth required)
router.post('/invitations/accept', acceptInvitation);

// Organisation registration (existing endpoints - keep for backward compatibility)
router.post('/registerOrganisation', authenticate, registerOrganisation);
router.post("/register", authenticate, registerOrganisation);
router.post("/me/registrations", authenticate, requireRole("ORG_ADMIN"), upload.single("document"), uploadOrganisationRegistration);

// RESTful Organisation CRUD endpoints (frontend expects these)
// GET /api/v1/organisations - List organisations (admin)
router.get('/', authenticate, requireRole("ORG_ADMIN"), listOrganisations);
// POST /api/v1/organisations - Create organisation
router.post('/', authenticate, registerOrganisation);
// GET /api/v1/organisations/me - Return only the authenticated user's organisation.
// Keep this before /:id so Express does not interpret "me" as an organisation ID.
router.get("/me", authenticate, requireRole("ORG_ADMIN", "FIELD_WORKER"), getMyOrganisation);
// GET /api/v1/organisations/:id - Get organisation by ID
router.get('/:id', authenticate, getOrganisationById);
// PUT /api/v1/organisations/:id - Update organisation
router.put('/:id', authenticate, requireRole("ORG_ADMIN"), updateOrganisation);
// DELETE /api/v1/organisations/:id - Delete organisation
router.delete('/:id', authenticate, requireRole("ORG_ADMIN"), deleteOrganisation);

// Member management endpoints
// GET /api/v1/organisations/:id/members - Get members
router.get('/:id/members', authenticate, requireRole("ORG_ADMIN"), getOrganisationMembers);
// POST /api/v1/organisations/:id/members - Add member (invite)
router.post('/:id/members', authenticate, requireRole("ORG_ADMIN"), addOrganisationMember);
// PATCH /api/v1/organisations/:id/members/:userId - Update member role
router.patch('/:id/members/:userId', authenticate, requireRole("ORG_ADMIN"), updateOrganisationMember);
// DELETE /api/v1/organisations/:id/members/:userId - Remove member
router.delete('/:id/members/:userId', authenticate, requireRole("ORG_ADMIN"), removeOrganisationMember);

// Settings endpoints
// GET /api/v1/organisations/:id/settings - Get settings
router.get('/:id/settings', authenticate, requireRole("ORG_ADMIN"), getOrganisationSettings);
// PATCH /api/v1/organisations/:id/settings - Update settings
router.patch('/:id/settings', authenticate, requireRole("ORG_ADMIN"), updateOrganisationSettings);

// Employee management (existing endpoints - keep for backward compatibility)
router.patch("/me/employees/:userId/role", authenticate, requireRole("ORG_ADMIN"), require("../controllers/employee.controller").updateEmployeeRole);
router.patch("/me/employees/:userId/status", authenticate, requireRole("ORG_ADMIN"), require("../controllers/employee.controller").deactivateEmployeeAccount);

module.exports = router;
