const prisma = require("../database/prisma");

const VALID_FUNDING_SOURCES = new Set(["DOMESTIC_DONATION", "CORPORATE_CSR", "FOREIGN_CONTRIBUTION"]);
const VALID_FUNDING_PURPOSES = new Set(["FOOD", "EDUCATION", "HEALTHCARE", "BIO_DIVERSITY", "OPERATIONS"]);
const FUND_POOL_ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

class ContributionRequestError extends Error {
  constructor(message, statusCode = 400, code = "INVALID_CONTRIBUTION") {
    super(message);
    this.name = "ContributionRequestError";
    this.statusCode = statusCode;
    this.code = code;
  }
}

function amountToCents(value, label, { allowZero = false } = {}) {
  if ((typeof value !== "string" && typeof value !== "number") ||
      (typeof value === "number" && !Number.isFinite(value))) {
    throw new ContributionRequestError(`${label} must be a valid amount with at most 2 decimal places`);
  }

  const text = String(value).trim();
  const match = /^(\d{1,12})(?:\.(\d{1,2}))?$/.exec(text);
  if (!match) {
    throw new ContributionRequestError(`${label} must be a valid amount with at most 2 decimal places`);
  }

  const cents = BigInt(match[1]) * 100n + BigInt((match[2] || "").padEnd(2, "0") || "0");
  if (!allowZero && cents <= 0n) {
    throw new ContributionRequestError(`${label} must be greater than zero`);
  }
  return cents;
}

function centsToAmount(cents) {
  return `${cents / 100n}.${String(cents % 100n).padStart(2, "0")}`;
}

function isReferenceCodeUniqueViolation(error) {
  if (error?.code !== "P2002") return false;
  const target = error.meta?.target;
  const fields = Array.isArray(target) ? target : [target];
  return fields.some((field) => String(field || "").toLowerCase().includes("reference"));
}

function duplicateReferenceError() {
  return new ContributionRequestError(
    "A contribution with this reference code already exists",
    409,
    "DUPLICATE_CONTRIBUTION_REFERENCE"
  );
}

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
  const referenceCode = typeof data?.referenceCode === "string" ? data.referenceCode.trim() : "";
  if (!referenceCode) throw new ContributionRequestError("Reference code is required");
  if (typeof data?.source !== "string" || !data.source.trim()) {
    throw new ContributionRequestError("Contribution source is required");
  }
  if (typeof data?.purpose !== "string" || !data.purpose.trim()) {
    throw new ContributionRequestError("Contribution purpose is required");
  }

  const totalCents = amountToCents(data.totalAmount, "Contribution amount");
  if (!Array.isArray(data.allocations) || data.allocations.length === 0) {
    throw new ContributionRequestError("At least one fund pool allocation is required");
  }

  const allocationIds = new Set();
  const allocations = data.allocations.map((allocation, index) => {
    if (!allocation || typeof allocation.fundPoolId !== "string" || !allocation.fundPoolId.trim()) {
      throw new ContributionRequestError(`Allocation ${index + 1} must include a fund pool`);
    }
    const fundPoolId = allocation.fundPoolId.trim();
    if (!FUND_POOL_ID_PATTERN.test(fundPoolId)) {
      throw new ContributionRequestError(`Allocation ${index + 1} must reference a valid fund pool`);
    }
    if (allocationIds.has(fundPoolId)) {
      throw new ContributionRequestError("Each fund pool can be allocated only once per contribution");
    }
    allocationIds.add(fundPoolId);
    const amountCents = amountToCents(allocation.amount, `Allocation ${index + 1} amount`, { allowZero: true });
    return { fundPoolId, amountCents };
  });

  const allocatedCents = allocations.reduce((sum, allocation) => sum + allocation.amountCents, 0n);
  if (allocatedCents !== totalCents) {
    throw new ContributionRequestError("Allocation total must exactly match the contribution amount");
  }

  try {
    return await prisma.$transaction(async (tx) => {
      const existing = await tx.contribution.findUnique({ where: { referenceCode } });
      if (existing) throw duplicateReferenceError();

      const pools = await tx.fundPool.findMany({
        where: { id: { in: [...allocationIds] } },
        select: { id: true },
      });
      const existingPoolIds = new Set(pools.map((pool) => pool.id));
      const unknownPool = [...allocationIds].find((id) => !existingPoolIds.has(id));
      if (unknownPool) {
        throw new ContributionRequestError(`Unknown fund pool: ${unknownPool}`, 400, "UNKNOWN_FUND_POOL");
      }

      return tx.contribution.create({
        data: {
          referenceCode,
          source: data.source.trim(),
          purpose: data.purpose.trim(),
          totalAmount: centsToAmount(totalCents),
          // This demo ledger's contribution and public totals are denominated in INR.
          currency: "INR",
          // Ordinary API requests are never permitted to classify records as simulated.
          isSimulated: false,
          allocations: {
            create: allocations.map(({ fundPoolId, amountCents }) => ({
              fundPoolId,
              amount: centsToAmount(amountCents),
            })),
          },
        },
        include: { allocations: { include: { fundPool: true } } },
      });
    });
  } catch (error) {
    if (error instanceof ContributionRequestError) throw error;
    if (isReferenceCodeUniqueViolation(error)) throw duplicateReferenceError();
    throw error;
  }
}

async function updateContribution(id, data) {
  return prisma.$transaction(async (tx) => {
    const updateData = {};
    if (data.referenceCode) updateData.referenceCode = data.referenceCode;
    if (data.source) updateData.source = data.source;
    if (data.purpose) updateData.purpose = data.purpose;
    if (data.totalAmount) updateData.totalAmount = data.totalAmount;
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
