const express = require("express");
const router = express.Router();
const { authenticate } = require("../middleware/auth.middleware");
const { requireRole } = require("../middleware/role.middleware");
const requireOrgAdmin = requireRole("ORG_ADMIN");
const assignmentController = require("../controllers/assignment.controller");

router.use(authenticate);

// Admin/OrgAdmin routes
router.get("/", requireOrgAdmin, assignmentController.listAssignments);
router.post("/", requireOrgAdmin, assignmentController.createAssignment);
router.get("/:id", requireOrgAdmin, assignmentController.getAssignmentById);
router.put("/:id", requireOrgAdmin, assignmentController.updateAssignment);
router.delete("/:id", requireOrgAdmin, assignmentController.deleteAssignment);
router.post("/:id/assign", requireOrgAdmin, assignmentController.assignUser);
router.post("/:id/unassign", requireOrgAdmin, assignmentController.unassignUser);
router.post("/:id/review", requireOrgAdmin, assignmentController.reviewAssignment);
router.get("/:id/submissions", requireOrgAdmin, assignmentController.getSubmissions);

// Task routes
router.get("/:id/tasks", requireOrgAdmin, assignmentController.listTasks);
router.post("/:id/tasks", requireOrgAdmin, assignmentController.createTask);
router.put("/:id/tasks/:taskId", requireOrgAdmin, assignmentController.updateTask);
router.delete("/:id/tasks/:taskId", requireOrgAdmin, assignmentController.deleteTask);

// Worker routes (field worker)
router.get("/my/assignments", assignmentController.getMyAssignments);
router.get("/my/assignments/:id", assignmentController.getMyAssignmentDetails);
router.post("/:id/submit", assignmentController.submitAssignment);

module.exports = router;