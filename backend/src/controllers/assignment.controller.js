const assignmentService = require("../services/assignment.service");

async function listAssignments(req, res) {
  try {
    const filters = {
      userId: req.query.userId,
      programmeId: req.query.programmeId,
      status: req.query.status,
    };
    const pagination = {
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 10,
    };

    const result = await assignmentService.listAssignments(filters, pagination);
    res.json({ success: true, message: "Assignments fetched successfully", ...result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function getAssignmentById(req, res) {
  try {
    const assignment = await assignmentService.getAssignmentById(req.params.id);
    if (!assignment) {
      return res.status(404).json({ success: false, message: "Assignment not found" });
    }
    res.json({ success: true, message: "Assignment fetched successfully", data: assignment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function createAssignment(req, res) {
  try {
    const assignment = await assignmentService.createAssignment(req.body);
    res.status(201).json({ success: true, message: "Assignment created successfully", data: assignment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function updateAssignment(req, res) {
  try {
    const assignment = await assignmentService.updateAssignment(req.params.id, req.body);
    res.json({ success: true, message: "Assignment updated successfully", data: assignment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function deleteAssignment(req, res) {
  try {
    await assignmentService.deleteAssignment(req.params.id);
    res.json({ success: true, message: "Assignment deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function assignUser(req, res) {
  try {
    const assignment = await assignmentService.assignUserToProgramme(req.params.id, req.body.userId);
    res.json({ success: true, message: "User assigned successfully", data: assignment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function unassignUser(req, res) {
  try {
    await assignmentService.unassignUserFromProgramme(req.params.id);
    res.json({ success: true, message: "User unassigned successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function submitAssignment(req, res) {
  try {
    const assignment = await assignmentService.submitAssignment(req.params.id, req.user.id, req.body);
    res.json({ success: true, message: "Assignment submitted successfully", data: assignment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function reviewAssignment(req, res) {
  try {
    const assignment = await assignmentService.reviewAssignment(req.params.id, req.user.id, req.body);
    res.json({ success: true, message: "Assignment reviewed successfully", data: assignment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function getSubmissions(req, res) {
  try {
    const submissions = await assignmentService.getAssignmentSubmissions(req.params.id);
    res.json({ success: true, message: "Submissions fetched successfully", data: submissions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function getMyAssignments(req, res) {
  try {
    const assignments = await assignmentService.getWorkerAssignments(req.user.id);
    res.json({ success: true, message: "My assignments fetched successfully", data: assignments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function getMyAssignmentDetails(req, res) {
  try {
    const assignment = await assignmentService.getWorkerAssignmentDetails(req.params.id, req.user.id);
    if (!assignment) {
      return res.status(404).json({ success: false, message: "Assignment not found" });
    }
    res.json({ success: true, message: "Assignment details fetched successfully", data: assignment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function listTasks(req, res) {
  try {
    const tasks = await assignmentService.getAssignmentTasks(req.params.id);
    res.json({ success: true, message: "Tasks fetched successfully", data: tasks });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function createTask(req, res) {
  try {
    const task = await assignmentService.createAssignmentTask(req.params.id, req.body);
    res.status(201).json({ success: true, message: "Task created successfully", data: task });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function updateTask(req, res) {
  try {
    const task = await assignmentService.updateAssignmentTask(req.params.taskId, req.body);
    res.json({ success: true, message: "Task updated successfully", data: task });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function deleteTask(req, res) {
  try {
    await assignmentService.deleteAssignmentTask(req.params.taskId);
    res.json({ success: true, message: "Task deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

module.exports = {
  listAssignments,
  getAssignmentById,
  createAssignment,
  updateAssignment,
  deleteAssignment,
  assignUser,
  unassignUser,
  submitAssignment,
  reviewAssignment,
  getSubmissions,
  getMyAssignments,
  getMyAssignmentDetails,
  listTasks,
  createTask,
  updateTask,
  deleteTask,
};