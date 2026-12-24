const prisma = require("../database/prisma");

const UUID_REGEX = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;

async function listAssignments(filters = {}, pagination = {}) {
  const { page = 1, limit = 10 } = pagination;
  const skip = (page - 1) * limit;
  const take = limit;

  const where = {};
  if (filters.userId && UUID_REGEX.test(filters.userId)) {
    where.userId = filters.userId;
  }
  if (filters.programmeId && UUID_REGEX.test(filters.programmeId)) {
    where.programmeId = filters.programmeId;
  }
  if (filters.isActive !== undefined) where.isActive = filters.isActive;

  const [assignments, total] = await Promise.all([
    prisma.programmeAssignment.findMany({
      where,
      skip,
      take,
      include: {
        user: { select: { id: true, username: true, email: true } },
        programme: { select: { id: true, name: true, description: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.programmeAssignment.count({ where }),
  ]);

  return {
    data: assignments,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

async function getAssignmentById(id) {
  return prisma.programmeAssignment.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, username: true, email: true } },
      programme: { select: { id: true, name: true, description: true } },
    },
  });
}

async function createAssignment(data) {
  return prisma.programmeAssignment.create({
    data: {
      userId: data.userId,
      programmeId: data.programmeId,
      role: data.role,
      isActive: data.isActive !== false,
    },
    include: {
      user: { select: { id: true, username: true, email: true } },
      programme: { select: { id: true, name: true, description: true } },
    },
  });
}

async function updateAssignment(id, data) {
  const updateData = {};
  if (data.role) updateData.role = data.role;
  if (data.isActive !== undefined) updateData.isActive = data.isActive;

  return prisma.programmeAssignment.update({
    where: { id },
    data: updateData,
    include: {
      user: { select: { id: true, username: true, email: true } },
      programme: { select: { id: true, name: true, description: true } },
    },
  });
}

async function deleteAssignment(id) {
  return prisma.programmeAssignment.delete({ where: { id } });
}

async function assignUserToProgramme(assignmentId, userId) {
  return prisma.programmeAssignment.update({
    where: { id: assignmentId },
    data: { userId, isActive: true },
    include: {
      user: { select: { id: true, username: true, email: true } },
      programme: { select: { id: true, name: true, description: true } },
    },
  });
}

async function unassignUserFromProgramme(assignmentId) {
  return prisma.programmeAssignment.update({
    where: { id: assignmentId },
    data: { isActive: false },
  });
}

async function submitAssignment(assignmentId, userId, submissionData) {
  return prisma.programmeAssignment.update({
    where: { id: assignmentId },
    data: { isActive: false, updatedAt: new Date() },
    include: {},
  });
}

async function reviewAssignment(assignmentId, reviewerId, reviewData) {
  return prisma.programmeAssignment.update({
    where: { id: assignmentId },
    data: { isActive: reviewData.approved ? false : true },
  });
}

async function getAssignmentSubmissions(assignmentId) {
  return prisma.assignmentTask.findMany({
    where: { assignmentId },
    include: {
      assignee: { select: { id: true, username: true, email: true } },
    },
  });
}

async function getWorkerAssignments(userId) {
  return prisma.programmeAssignment.findMany({
    where: { userId, isActive: true },
    include: {
      programme: { select: { id: true, name: true, description: true, startDate: true, endDate: true } },
    },
  });
}

async function getWorkerAssignmentDetails(assignmentId, userId) {
  return prisma.programmeAssignment.findFirst({
    where: { id: assignmentId, userId },
    include: {
      programme: { select: { id: true, name: true, description: true, startDate: true, endDate: true } },
    },
  });
}

async function getAssignmentTasks(assignmentId) {
  return prisma.assignmentTask.findMany({
    where: { assignmentId },
    include: { assignee: { select: { id: true, username: true, email: true } } },
    orderBy: { priority: "desc" },
  });
}

async function createAssignmentTask(assignmentId, data) {
  return prisma.assignmentTask.create({
    data: {
      assignmentId,
      title: data.title,
      description: data.description,
      priority: data.priority || 0,
      dueDate: data.dueDate ? new Date(data.dueDate) : null,
      assigneeId: data.assigneeId,
    },
    include: { assignee: { select: { id: true, username: true, email: true } } },
  });
}

async function updateAssignmentTask(taskId, data) {
  const updateData = {};
  if (data.title) updateData.title = data.title;
  if (data.description !== undefined) updateData.description = data.description;
  if (data.status) updateData.status = data.status;
  if (data.priority !== undefined) updateData.priority = data.priority;
  if (data.dueDate !== undefined) updateData.dueDate = data.dueDate ? new Date(data.dueDate) : null;
  if (data.assigneeId !== undefined) updateData.assigneeId = data.assigneeId;
  if (data.completedAt !== undefined) updateData.completedAt = data.completedAt ? new Date(data.completedAt) : null;

  return prisma.assignmentTask.update({
    where: { id: taskId },
    data: updateData,
    include: { assignee: { select: { id: true, username: true, email: true } } },
  });
}

async function deleteAssignmentTask(taskId) {
  return prisma.assignmentTask.delete({ where: { id: taskId } });
}

module.exports = {
  listAssignments,
  getAssignmentById,
  createAssignment,
  updateAssignment,
  deleteAssignment,
  assignUserToProgramme,
  unassignUserFromProgramme,
  submitAssignment,
  reviewAssignment,
  getAssignmentSubmissions,
  getWorkerAssignments,
  getWorkerAssignmentDetails,
  getAssignmentTasks,
  createAssignmentTask,
  updateAssignmentTask,
  deleteAssignmentTask,
};