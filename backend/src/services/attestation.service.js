const prisma = require("../database/prisma");

const UUID_REGEX = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;

async function listAttestations(filters = {}, pagination = {}) {
  const { page = 1, limit = 10 } = pagination;
  const skip = (page - 1) * limit;
  const take = limit;

  const where = {};
  if (filters.activityId && UUID_REGEX.test(filters.activityId)) {
    where.activityId = filters.activityId;
  }
  if (filters.level) where.level = filters.level;
  if (filters.decision) where.decision = filters.decision;
  if (filters.reviewerId && UUID_REGEX.test(filters.reviewerId)) {
    where.reviewerId = filters.reviewerId;
  }

  const [attestations, total] = await Promise.all([
    prisma.attestation.findMany({
      where,
      skip,
      take,
      include: {
        activity: { select: { id: true, activityKind: true, programmeId: true } },
        reviewer: { select: { id: true, username: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.attestation.count({ where }),
  ]);

  return {
    data: attestations,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

async function getAttestationById(id) {
  return prisma.attestation.findUnique({
    where: { id },
    include: {
      activity: { select: { id: true, name: true, programmeId: true } },
      reviewer: { select: { id: true, username: true, email: true } },
    },
  });
}

async function createAttestation(data) {
  return prisma.attestation.create({
    data: {
      activityId: data.activityId,
      level: data.level,
      decision: data.decision || "PENDING",
      reviewerId: data.reviewerId,
      decisionReason: data.decisionReason,
      evidenceReviewed: data.evidenceReviewed || [],
    },
    include: {
      activity: { select: { id: true, activityKind: true } },
      reviewer: { select: { id: true, username: true, email: true } },
    },
  });
}

async function updateAttestation(id, data) {
  const updateData = {};
  if (data.level) updateData.level = data.level;
  if (data.decision) updateData.decision = data.decision;
  if (data.decisionReason !== undefined) updateData.decisionReason = data.decisionReason;
  if (data.evidenceReviewed) updateData.evidenceReviewed = data.evidenceReviewed;

  return prisma.attestation.update({
    where: { id },
    data: updateData,
    include: {
      activity: { select: { id: true, activityKind: true } },
      reviewer: { select: { id: true, username: true, email: true } },
    },
  });
}

async function deleteAttestation(id) {
  return prisma.attestation.delete({ where: { id } });
}

async function getActivityAttestations(activityId) {
  return prisma.attestation.findMany({
    where: { activityId },
    include: { reviewer: { select: { id: true, username: true, email: true } } },
    orderBy: { createdAt: "desc" },
  });
}

async function submitAttestation(id, reviewerId, decisionData) {
  return prisma.attestation.update({
    where: { id },
    data: {
      decision: decisionData.decision,
      decisionReason: decisionData.decisionReason,
      evidenceReviewed: decisionData.evidenceReviewed,
      reviewerId,
    },
    include: {
      activity: { select: { id: true, activityKind: true } },
      reviewer: { select: { id: true, username: true, email: true } },
    },
  });
}

async function verifyAttestation(id, verifierId) {
  return prisma.attestation.update({
    where: { id },
    data: { decision: "VERIFIED" },
  });
}

module.exports = {
  listAttestations,
  getAttestationById,
  createAttestation,
  updateAttestation,
  deleteAttestation,
  getActivityAttestations,
  submitAttestation,
  verifyAttestation,
};