const prisma = require("../database/prisma");

const VALID_COMPLIANCE_ENTITY_TYPES = new Set([
  'ORGANISATION',
  'PROGRAMME',
  'ACTIVITY',
  'TRANSFER',
  'PARTNER',
]);
const VALID_COMPLIANCE_STATUSES = new Set([
  'COMPLIANT',
  'NON_COMPLIANT',
  'PENDING_REVIEW',
  'EXPIRED',
]);
const UUID_REGEX = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;

async function listCompliance(filters = {}, pagination = {}) {
  const { page = 1, limit = 10 } = pagination;
  const skip = (page - 1) * limit;
  const take = limit;

  // Sanitize filters so invalid / "undefined" / garbage values are not
  // passed straight to Prisma (which would throw a 500 on bad enum/UUID).
  const where = {};
  if (filters.entityType && VALID_COMPLIANCE_ENTITY_TYPES.has(filters.entityType)) {
    where.entityType = filters.entityType;
  }
  if (filters.entityId && UUID_REGEX.test(filters.entityId)) {
    where.entityId = filters.entityId;
  }
  if (filters.status && VALID_COMPLIANCE_STATUSES.has(filters.status)) {
    where.status = filters.status;
  }
  if (filters.dueDateBefore) where.dueDate = { lte: new Date(filters.dueDateBefore) };
  if (filters.dueDateAfter) where.dueDate = { ...where.dueDate, gte: new Date(filters.dueDateAfter) };

  const [compliance, total] = await Promise.all([
    prisma.compliance.findMany({
      where,
      skip,
      take,
      orderBy: { dueDate: "asc" },
    }),
    prisma.compliance.count({ where }),
  ]);

  return {
    data: compliance,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

async function getComplianceById(id) {
  return prisma.compliance.findUnique({ where: { id } });
}

async function createCompliance(data) {
  return prisma.compliance.create({
    data: {
      requirement: data.requirement,
      description: data.description,
      status: data.status || "PENDING_REVIEW",
      dueDate: data.dueDate ? new Date(data.dueDate) : null,
      details: data.details,
      entityType: data.entityType,
      entityId: data.entityId,
    },
  });
}

async function updateCompliance(id, data) {
  const updateData = {};
  if (data.requirement) updateData.requirement = data.requirement;
  if (data.description !== undefined) updateData.description = data.description;
  if (data.status) updateData.status = data.status;
  if (data.dueDate !== undefined) updateData.dueDate = data.dueDate ? new Date(data.dueDate) : null;
  if (data.details) updateData.details = data.details;
  if (data.completedAt !== undefined) updateData.completedAt = data.completedAt ? new Date(data.completedAt) : null;

  return prisma.compliance.update({ where: { id }, data: updateData });
}

async function deleteCompliance(id) {
  return prisma.compliance.delete({ where: { id } });
}

async function getComplianceDashboard(filters = {}) {
  const where = {};
  if (filters.entityType && VALID_COMPLIANCE_ENTITY_TYPES.has(filters.entityType)) {
    where.entityType = filters.entityType;
  }
  if (filters.entityId && UUID_REGEX.test(filters.entityId)) {
    where.entityId = filters.entityId;
  }

  const [total, compliant, nonCompliant, pending, overdue] = await Promise.all([
    prisma.compliance.count({ where }),
    prisma.compliance.count({ where: { ...where, status: "COMPLIANT" } }),
    prisma.compliance.count({ where: { ...where, status: "NON_COMPLIANT" } }),
    prisma.compliance.count({ where: { ...where, status: "PENDING_REVIEW" } }),
    prisma.compliance.count({
      where: {
        ...where,
        status: { in: ["PENDING_REVIEW", "NON_COMPLIANT"] },
        dueDate: { lt: new Date() },
      },
    }),
  ]);

  return { total, compliant, nonCompliant, pending, overdue };
}

async function getComplianceReport(filters = {}) {
  const where = {};
  if (filters.entityType && VALID_COMPLIANCE_ENTITY_TYPES.has(filters.entityType)) {
    where.entityType = filters.entityType;
  }
  if (filters.entityId && UUID_REGEX.test(filters.entityId)) {
    where.entityId = filters.entityId;
  }
  if (filters.status && VALID_COMPLIANCE_STATUSES.has(filters.status)) {
    where.status = filters.status;
  }

  const items = await prisma.compliance.findMany({
    where,
    orderBy: { dueDate: "asc" },
  });

  return items;
}

async function checkEntityCompliance(entityType, entityId) {
  if (!VALID_COMPLIANCE_ENTITY_TYPES.has(entityType) || !UUID_REGEX.test(entityId)) {
    return {
      entityType,
      entityId,
      overallStatus: "NO_REQUIREMENTS",
      totalRequirements: 0,
      compliantCount: 0,
      nonCompliantCount: 0,
      pendingCount: 0,
      items: [],
    };
  }

  const compliance = await prisma.compliance.findMany({
    where: { entityType, entityId },
  });

  const allCompliant = compliance.every((c) => c.status === "COMPLIANT");
  const hasNonCompliant = compliance.some((c) => c.status === "NON_COMPLIANT");
  const hasPending = compliance.some((c) => c.status === "PENDING_REVIEW");

  let overallStatus = "COMPLIANT";
  if (hasNonCompliant) overallStatus = "NON_COMPLIANT";
  else if (hasPending) overallStatus = "PENDING_REVIEW";
  else if (compliance.length === 0) overallStatus = "NO_REQUIREMENTS";

  return {
    entityType,
    entityId,
    overallStatus,
    totalRequirements: compliance.length,
    compliantCount: compliance.filter((c) => c.status === "COMPLIANT").length,
    nonCompliantCount: compliance.filter((c) => c.status === "NON_COMPLIANT").length,
    pendingCount: compliance.filter((c) => c.status === "PENDING_REVIEW").length,
    items: compliance,
  };
}

module.exports = {
  listCompliance,
  getComplianceById,
  createCompliance,
  updateCompliance,
  deleteCompliance,
  getComplianceDashboard,
  getComplianceReport,
  checkEntityCompliance,
};