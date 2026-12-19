const prisma = require("../database/prisma");

async function listDisbursements(filters = {}, pagination = {}) {
  const { page = 1, limit = 10 } = pagination;
  const skip = (page - 1) * limit;
  const take = limit;

  const where = {};
  if (filters.transferId) where.transferId = filters.transferId;
  if (filters.status) where.status = filters.status;
  if (filters.scheduledDateBefore) where.scheduledDate = { lte: new Date(filters.scheduledDateBefore) };
  if (filters.scheduledDateAfter) where.scheduledDate = { ...where.scheduledDate, gte: new Date(filters.scheduledDateAfter) };

  const [disbursements, total] = await Promise.all([
    prisma.disbursementSchedule.findMany({
      where,
      skip,
      take,
      include: {
        transfer: {
          select: { id: true, purpose: true, amount: true, currency: true, status: true, sourceId: true, partnerId: true },
        },
      },
      orderBy: { scheduledDate: "asc" },
    }),
    prisma.disbursementSchedule.count({ where }),
  ]);

  return {
    data: disbursements,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

async function getDisbursementById(id) {
  return prisma.disbursementSchedule.findUnique({
    where: { id },
    include: {
      transfer: {
        select: { id: true, purpose: true, amount: true, currency: true, status: true, sourceId: true, partnerId: true },
      },
    },
  });
}

async function createDisbursement(data) {
  return prisma.disbursementSchedule.create({
    data: {
      transferId: data.transferId,
      scheduledDate: new Date(data.scheduledDate),
      amount: data.amount,
      status: data.status || "PENDING",
      notes: data.notes,
    },
    include: {
      transfer: { select: { id: true, purpose: true, amount: true, currency: true, status: true } },
    },
  });
}

async function updateDisbursement(id, data) {
  const updateData = {};
  if (data.scheduledDate) updateData.scheduledDate = new Date(data.scheduledDate);
  if (data.amount) updateData.amount = data.amount;
  if (data.status) updateData.status = data.status;
  if (data.notes !== undefined) updateData.notes = data.notes;
  if (data.processedAt !== undefined) updateData.processedAt = data.processedAt ? new Date(data.processedAt) : null;
  if (data.failureReason !== undefined) updateData.failureReason = data.failureReason;

  return prisma.disbursementSchedule.update({
    where: { id },
    data: updateData,
    include: { transfer: { select: { id: true, purpose: true, amount: true, currency: true } } },
  });
}

async function deleteDisbursement(id) {
  return prisma.disbursementSchedule.delete({ where: { id } });
}

async function processDisbursement(id, userId) {
  return prisma.$transaction(async (tx) => {
    const disbursement = await tx.disbursementSchedule.update({
      where: { id },
      data: { status: "PROCESSED", processedAt: new Date() },
    });

    await tx.transfer.update({
      where: { id: disbursement.transferId },
      data: { status: "COMPLETED", processedAt: new Date() },
    });

    return disbursement;
  });
}

async function cancelDisbursement(id, reason) {
  return prisma.disbursementSchedule.update({
    where: { id },
    data: { status: "CANCELLED", failureReason: reason },
  });
}

async function getUpcomingDisbursements(days = 7) {
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + days);

  return prisma.disbursementSchedule.findMany({
    where: {
      status: { in: ["PENDING", "SCHEDULED"] },
      scheduledDate: { lte: futureDate },
    },
    include: {
      transfer: { select: { id: true, purpose: true, amount: true, currency: true, status: true, sourceId: true, partnerId: true } },
    },
    orderBy: { scheduledDate: "asc" },
  });
}

async function exportDisbursements(filters = {}) {
  const where = {};
  if (filters.status) where.status = filters.status;
  if (filters.transferId) where.transferId = filters.transferId;

  return prisma.disbursementSchedule.findMany({
    where,
    include: {
      transfer: {
        select: { id: true, purpose: true, amount: true, currency: true, status: true, sourceId: true, partnerId: true },
      },
    },
    orderBy: { scheduledDate: "asc" },
  });
}

module.exports = {
  listDisbursements,
  getDisbursementById,
  createDisbursement,
  updateDisbursement,
  deleteDisbursement,
  processDisbursement,
  cancelDisbursement,
  getUpcomingDisbursements,
  exportDisbursements,
};