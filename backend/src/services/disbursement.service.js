const prisma = require("../database/prisma");

const VALID_DISBURSEMENT_STATUSES = new Set([
  "PENDING",
  "SCHEDULED",
  "PROCESSED",
  "FAILED",
  "CANCELLED",
]);
const UUID_REGEX = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;

async function listDisbursements(filters = {}, pagination = {}) {
  const { page = 1, limit = 10 } = pagination;
  const skip = (page - 1) * limit;
  const take = limit;

  const where = {};
  if (filters.transferId && UUID_REGEX.test(filters.transferId)) {
    where.transferId = filters.transferId;
  }
  if (filters.status && VALID_DISBURSEMENT_STATUSES.has(filters.status)) {
    where.status = filters.status;
  }
  if (filters.scheduledDateBefore) {
    const d = new Date(filters.scheduledDateBefore);
    if (!Number.isNaN(d.getTime())) where.scheduledDate = { lte: d };
  }
  if (filters.scheduledDateAfter) {
    const d = new Date(filters.scheduledDateAfter);
    if (!Number.isNaN(d.getTime())) where.scheduledDate = { ...where.scheduledDate, gte: d };
  }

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
  if (data.status !== undefined && data.status !== "PENDING") {
    const error = new Error("Disbursement status is managed by the validated processing flow");
    error.statusCode = 400;
    error.code = "DISBURSEMENT_STATUS_MANAGED";
    throw error;
  }

  return prisma.$transaction(async (tx) => {
    const transfer = await tx.transfer.findUnique({
      where: { id: data.transferId },
      select: { id: true, status: true, isSimulated: true },
    });
    if (!transfer) {
      const error = new Error("Transfer not found");
      error.statusCode = 404;
      error.code = "TRANSFER_NOT_FOUND";
      throw error;
    }
    if (transfer.status !== "RELEASED") {
      const error = new Error("Only a released transfer can have a disbursement created");
      error.statusCode = 409;
      error.code = "TRANSFER_NOT_RELEASED";
      throw error;
    }

    return tx.disbursementSchedule.create({
      data: {
        transferId: data.transferId,
        scheduledDate: new Date(data.scheduledDate),
        amount: data.amount,
        status: "PENDING",
        isSimulated: transfer.isSimulated === true,
        notes: data.notes,
      },
      include: {
        transfer: { select: { id: true, purpose: true, amount: true, currency: true, status: true } },
      },
    });
  });
}

async function updateDisbursement(id, data) {
  if (data.status !== undefined || data.processedAt !== undefined) {
    const error = new Error("Disbursement status and processedAt are managed by the validated processing flow");
    error.statusCode = 400;
    error.code = "DISBURSEMENT_STATUS_MANAGED";
    throw error;
  }

  const updateData = {};
  if (data.scheduledDate) updateData.scheduledDate = new Date(data.scheduledDate);
  if (data.amount) updateData.amount = data.amount;
  if (data.notes !== undefined) updateData.notes = data.notes;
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

async function processDisbursementInTransaction(tx, id) {
  const existing = await tx.disbursementSchedule.findUnique({
    where: { id },
    select: { id: true, transfer: { select: { status: true } } },
  });
  if (!existing) {
    const error = new Error("Disbursement not found");
    error.statusCode = 404;
    error.code = "DISBURSEMENT_NOT_FOUND";
    throw error;
  }
  if (existing.transfer?.status !== "RELEASED") {
    const error = new Error("Only a disbursement linked to a released transfer can be processed");
    error.statusCode = 409;
    error.code = "TRANSFER_NOT_RELEASED";
    throw error;
  }

  const processedAt = new Date();
  const disbursement = await tx.disbursementSchedule.update({
    where: { id },
    data: { status: "PROCESSED", processedAt },
  });

  return { disbursement };
}

async function createAndProcessReleasedTransferInTransaction(tx, transfer) {
  if (!transfer || transfer.status !== "RELEASED") {
    throw new Error("Only a released transfer can be processed as a disbursement");
  }

  const disbursement = await tx.disbursementSchedule.create({
    data: {
      transferId: transfer.id,
      scheduledDate: transfer.releasedAt || new Date(),
      amount: transfer.amount,
      status: "SCHEDULED",
      isSimulated: transfer.isSimulated === true,
      notes: "Created from a validated transfer release",
    },
  });

  const processed = await processDisbursementInTransaction(tx, disbursement.id);
  return { ...processed, transfer };
}

async function processDisbursement(id, userId) {
  const result = await prisma.$transaction((tx) => processDisbursementInTransaction(tx, id));
  return result.disbursement;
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
  if (filters.status && VALID_DISBURSEMENT_STATUSES.has(filters.status)) {
    where.status = filters.status;
  }
  if (filters.transferId && UUID_REGEX.test(filters.transferId)) {
    where.transferId = filters.transferId;
  }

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
  createAndProcessReleasedTransferInTransaction,
  cancelDisbursement,
  getUpcomingDisbursements,
  exportDisbursements,
};
