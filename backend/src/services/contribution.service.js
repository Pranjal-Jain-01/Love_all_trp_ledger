const prisma = require("../database/prisma");

const VALID_FUNDING_SOURCES = new Set(["DOMESTIC_DONATION", "CORPORATE_CSR", "FOREIGN_CONTRIBUTION"]);
const VALID_FUNDING_PURPOSES = new Set(["FOOD", "EDUCATION", "HEALTHCARE", "BIO_DIVERSITY", "OPERATIONS"]);

async function listContributions(filters = {}, pagination = {}) {
  const { page = 1, limit = 10 } = pagination;
  const skip = (page - 1) * limit;
  const take = limit;

  const where = {};
  if (filters.source && VALID_FUNDING_SOURCES.has(filters.source)) {
    where.source = { contains: filters.source, mode: "insensitive" };
  }
  if (filters.purpose && VALID_FUNDING_PURPOSES.has(filters.purpose)) {
    where.purpose = filters.purpose;
  }
  if (filters.isSimulated !== undefined) where.isSimulated = filters.isSimulated;
  if (filters.referenceCode) where.referenceCode = { contains: filters.referenceCode, mode: "insensitive" };

  const [contributions, total] = await Promise.all([
    prisma.contribution.findMany({
      where,
      skip,
      take,
      include: {
        allocations: { include: { fundPool: { select: { id: true, name: true } } } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.contribution.count({ where }),
  ]);

  return {
    data: contributions,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

async function getContributionById(id) {
  return prisma.contribution.findUnique({
    where: { id },
    include: { allocations: { include: { fundPool: true } } },
  });
}

async function createContribution(data) {
  return prisma.$transaction(async (tx) => {
    const contribution = await tx.contribution.create({
      data: {
        referenceCode: data.referenceCode,
        source: data.source,
        purpose: data.purpose,
        totalAmount: data.totalAmount,
        isSimulated: data.isSimulated ?? true,
        allocations: {
          create: (data.allocations || []).map((a) => ({
            fundPoolId: a.fundPoolId,
            amount: a.amount,
          })),
        },
      },
      include: { allocations: { include: { fundPool: true } } },
    });
    return contribution;
  });
}

async function updateContribution(id, data) {
  return prisma.$transaction(async (tx) => {
    const updateData = {};
    if (data.referenceCode) updateData.referenceCode = data.referenceCode;
    if (data.source) updateData.source = data.source;
    if (data.purpose) updateData.purpose = data.purpose;
    if (data.totalAmount) updateData.totalAmount = data.totalAmount;
    if (data.isSimulated !== undefined) updateData.isSimulated = data.isSimulated;

    const contribution = await tx.contribution.update({
      where: { id },
      data: updateData,
      include: { allocations: { include: { fundPool: true } } },
    });

    if (data.allocations) {
      await tx.contributionAllocation.deleteMany({ where: { contributionId: id } });
      await tx.contributionAllocation.createMany({
        data: data.allocations.map((a) => ({
          contributionId: id,
          fundPoolId: a.fundPoolId,
          amount: a.amount,
        })),
      });
    }

    return contribution;
  });
}

async function deleteContribution(id) {
  return prisma.$transaction(async (tx) => {
    await tx.contributionAllocation.deleteMany({ where: { contributionId: id } });
    await tx.contribution.delete({ where: { id } });
  });
}

async function listFundPools(filters = {}, pagination = {}) {
  const { page = 1, limit = 10 } = pagination;
  const skip = (page - 1) * limit;
  const take = limit;

  const where = {};
  if (filters.name) where.name = { contains: filters.name, mode: "insensitive" };

  const [fundPools, total] = await Promise.all([
    prisma.fundPool.findMany({
      where,
      skip,
      take,
      include: { allocations: { include: { contribution: { select: { id: true, referenceCode: true } } } } },
      orderBy: { name: "asc" },
    }),
    prisma.fundPool.count({ where }),
  ]);

  return { data: fundPools, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
}

async function createFundPool(data) {
  return prisma.fundPool.create({
    data: { name: data.name, description: data.description },
    include: { allocations: true },
  });
}

async function updateFundPool(id, data) {
  const updateData = {};
  if (data.name) updateData.name = data.name;
  if (data.description !== undefined) updateData.description = data.description;

  return prisma.fundPool.update({ where: { id }, data: updateData, include: { allocations: true } });
}

async function deleteFundPool(id) {
  return prisma.fundPool.delete({ where: { id } });
}

async function getFundPoolAllocations(fundPoolId) {
  return prisma.contributionAllocation.findMany({
    where: { fundPoolId },
    include: { contribution: { select: { id: true, referenceCode: true, source: true, purpose: true, totalAmount: true } } },
  });
}

module.exports = {
  listContributions,
  getContributionById,
  createContribution,
  updateContribution,
  deleteContribution,
  listFundPools,
  createFundPool,
  updateFundPool,
  deleteFundPool,
  getFundPoolAllocations,
};