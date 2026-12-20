const prisma = require("../database/prisma");

const VALID_LEDGER_ENTRY_TYPES = new Set(["DEBIT", "CREDIT"]);
const UUID_REGEX = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;

async function listLedgerAccounts(filters = {}, pagination = {}) {
  const { page = 1, limit = 50 } = pagination;
  const skip = (page - 1) * limit;
  const take = limit;

  const where = {};
  if (filters.organisationId && UUID_REGEX.test(filters.organisationId)) {
    where.organisationId = filters.organisationId;
  } else {
    // No valid organisation scope: return nothing rather than leaking accounts
    // across organisations, and never let a bad UUID reach Prisma.
    return {
      data: [],
      pagination: { page, limit, total: 0, totalPages: 0 },
    };
  }
  if (filters.type) where.type = filters.type;
  if (filters.isActive !== undefined) where.isActive = filters.isActive;
  if (filters.parentId !== undefined) where.parentId = filters.parentId === "null" ? null : filters.parentId;

  const [accounts, total] = await Promise.all([
    prisma.ledgerAccount.findMany({
      where,
      skip,
      take,
      include: { parent: { select: { id: true, code: true, name: true } }, children: { select: { id: true, code: true, name: true } } },
      orderBy: { code: "asc" },
    }),
    prisma.ledgerAccount.count({ where }),
  ]);

  return { data: accounts, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
}

async function getLedgerAccountById(id) {
  return prisma.ledgerAccount.findUnique({
    where: { id },
    include: { parent: true, children: true, organisation: { select: { id: true, legalName: true } } },
  });
}

async function createLedgerAccount(data) {
  return prisma.ledgerAccount.create({
    data: {
      code: data.code,
      name: data.name,
      description: data.description,
      type: data.type,
      parentId: data.parentId,
      isActive: data.isActive ?? true,
      currency: data.currency || "USD",
      organisationId: data.organisationId,
    },
    include: { parent: { select: { id: true, code: true, name: true } } },
  });
}

async function updateLedgerAccount(id, data) {
  const updateData = {};
  if (data.code) updateData.code = data.code;
  if (data.name) updateData.name = data.name;
  if (data.description !== undefined) updateData.description = data.description;
  if (data.type) updateData.type = data.type;
  if (data.parentId !== undefined) updateData.parentId = data.parentId === "null" ? null : data.parentId;
  if (data.isActive !== undefined) updateData.isActive = data.isActive;
  if (data.currency) updateData.currency = data.currency;

  return prisma.ledgerAccount.update({
    where: { id },
    data: updateData,
    include: { parent: { select: { id: true, code: true, name: true } } },
  });
}

async function deleteLedgerAccount(id) {
  const children = await prisma.ledgerAccount.count({ where: { parentId: id } });
  if (children > 0) {
    throw new Error("Cannot delete account with child accounts");
  }
  return prisma.ledgerAccount.delete({ where: { id } });
}

async function listLedgerEntries(filters = {}, pagination = {}) {
  const { page = 1, limit = 50 } = pagination;
  const skip = (page - 1) * limit;
  const take = limit;

  const where = {};
  if (filters.organisationId && UUID_REGEX.test(filters.organisationId)) {
    where.organisationId = filters.organisationId;
  } else {
    return {
      data: [],
      pagination: { page, limit, total: 0, totalPages: 0 },
    };
  }
  if (filters.accountId && UUID_REGEX.test(filters.accountId)) {
    where.accountId = filters.accountId;
  }
  if (filters.entryType && VALID_LEDGER_ENTRY_TYPES.has(filters.entryType)) {
    where.entryType = filters.entryType;
  }
  if (filters.isPosted !== undefined) where.isPosted = filters.isPosted;
  if (filters.referenceType) where.referenceType = filters.referenceType;
  if (filters.referenceId && UUID_REGEX.test(filters.referenceId)) {
    where.referenceId = filters.referenceId;
  }
  if (filters.entryDateFrom) where.entryDate = { gte: new Date(filters.entryDateFrom) };
  if (filters.entryDateTo) where.entryDate = { ...where.entryDate, lte: new Date(filters.entryDateTo) };

  const [entries, total] = await Promise.all([
    prisma.ledgerEntry.findMany({
      where,
      skip,
      take,
      include: { account: { select: { id: true, code: true, name: true, type: true } }, organisation: { select: { id: true, legalName: true } } },
      orderBy: { entryDate: "desc" },
    }),
    prisma.ledgerEntry.count({ where }),
  ]);

  return { data: entries, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
}

async function getLedgerEntryById(id) {
  return prisma.ledgerEntry.findUnique({
    where: { id },
    include: { account: true, organisation: { select: { id: true, legalName: true } } },
  });
}

async function createLedgerEntry(data) {
  return prisma.ledgerEntry.create({
    data: {
      entryType: data.entryType,
      amount: data.amount,
      currency: data.currency || "USD",
      description: data.description,
      reference: data.reference,
      referenceType: data.referenceType,
      referenceId: data.referenceId,
      entryDate: data.entryDate ? new Date(data.entryDate) : new Date(),
      postedAt: data.postedAt ? new Date(data.postedAt) : null,
      isPosted: data.isPosted || false,
      metadata: data.metadata,
      accountId: data.accountId,
      organisationId: data.organisationId,
    },
    include: { account: { select: { id: true, code: true, name: true, type: true } } },
  });
}

async function updateLedgerEntry(id, data) {
  const updateData = {};
  if (data.amount) updateData.amount = data.amount;
  if (data.description !== undefined) updateData.description = data.description;
  if (data.reference !== undefined) updateData.reference = data.reference;
  if (data.referenceType) updateData.referenceType = data.referenceType;
  if (data.referenceId) updateData.referenceId = data.referenceId;
  if (data.entryDate) updateData.entryDate = new Date(data.entryDate);
  if (data.postedAt !== undefined) updateData.postedAt = data.postedAt ? new Date(data.postedAt) : null;
  if (data.isPosted !== undefined) updateData.isPosted = data.isPosted;
  if (data.metadata) updateData.metadata = data.metadata;

  return prisma.ledgerEntry.update({ where: { id }, data: updateData, include: { account: { select: { id: true, code: true, name: true, type: true } } } });
}

async function deleteLedgerEntry(id) {
  return prisma.ledgerEntry.delete({ where: { id } });
}

async function postLedgerEntry(id) {
  return prisma.ledgerEntry.update({
    where: { id },
    data: { isPosted: true, postedAt: new Date() },
  });
}

async function getLedgerSummary(filters = {}) {
  if (!(filters.organisationId && UUID_REGEX.test(filters.organisationId))) {
    return { totalDebits: 0, totalCredits: 0, balance: 0, byType: {} };
  }
  const where = { organisationId: filters.organisationId, isPosted: true };
  if (filters.entryDateFrom) where.entryDate = { gte: new Date(filters.entryDateFrom) };
  if (filters.entryDateTo) where.entryDate = { ...where.entryDate, lte: new Date(filters.entryDateTo) };

  const entries = await prisma.ledgerEntry.findMany({
    where,
    include: { account: { select: { id: true, code: true, name: true, type: true } } },
  });

  const summary = { totalDebits: 0, totalCredits: 0, byType: {} };
  for (const entry of entries) {
    const amount = Number(entry.amount);
    if (entry.entryType === "DEBIT") {
      summary.totalDebits += amount;
    } else {
      summary.totalCredits += amount;
    }
    const type = entry.account.type;
    if (!summary.byType[type]) summary.byType[type] = { debits: 0, credits: 0 };
    if (entry.entryType === "DEBIT") summary.byType[type].debits += amount;
    else summary.byType[type].credits += amount;
  }

  summary.balance = summary.totalDebits - summary.totalCredits;
  return summary;
}

async function getTrialBalance(filters = {}) {
  if (!(filters.organisationId && UUID_REGEX.test(filters.organisationId))) {
    return [];
  }
  const where = { organisationId: filters.organisationId, isPosted: true };
  if (filters.asOfDate) where.entryDate = { lte: new Date(filters.asOfDate) };

  const entries = await prisma.ledgerEntry.findMany({
    where,
    include: { account: { select: { id: true, code: true, name: true, type: true } } },
  });

  const accountBalances = {};
  for (const entry of entries) {
    const accId = entry.account.id;
    const amount = Number(entry.amount);
    if (!accountBalances[accId]) {
      accountBalances[accId] = { account: entry.account, debitTotal: 0, creditTotal: 0, balance: 0 };
    }
    if (entry.entryType === "DEBIT") accountBalances[accId].debitTotal += amount;
    else accountBalances[accId].creditTotal += amount;
    accountBalances[accId].balance = accountBalances[accId].debitTotal - accountBalances[accId].creditTotal;
  }

  return Object.values(accountBalances).sort((a, b) => a.account.code.localeCompare(b.account.code));
}

module.exports = {
  listLedgerAccounts,
  getLedgerAccountById,
  createLedgerAccount,
  updateLedgerAccount,
  deleteLedgerAccount,
  listLedgerEntries,
  getLedgerEntryById,
  createLedgerEntry,
  updateLedgerEntry,
  deleteLedgerEntry,
  postLedgerEntry,
  getLedgerSummary,
  getTrialBalance,
};