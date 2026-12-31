const prisma = require("../database/prisma");

const CONTRIBUTION_SOURCE_CANONICAL = new Map([
  ["DOMESTIC_DONATION", "DOMESTIC_DONATION"],
  ["DOMESTIC_INDIVIDUAL", "DOMESTIC_DONATION"],
  ["CORPORATE_CSR", "CORPORATE_CSR"],
  ["FOREIGN_CONTRIBUTION", "FOREIGN_CONTRIBUTION"],
]);
const FUND_POOL_NAMES = new Set(["FOOD", "EDUCATION", "HEALTHCARE", "BIO_DIVERSITY", "OPERATIONS"]);
// GENERAL and CORPUS are used by the existing donation flow. The remaining
// values come from FundingPurpose in the Prisma schema.
const VALID_CONTRIBUTION_PURPOSES = new Set(["GENERAL", "CORPUS", ...FUND_POOL_NAMES]);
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

function normalizeContributionInput(data) {
  const referenceCode = typeof data?.referenceCode === "string" ? data.referenceCode.trim() : "";
  if (!referenceCode) throw new ContributionRequestError("Reference code is required");
  const sourceInput = typeof data?.source === "string" ? data.source.trim().toUpperCase() : "";
  const source = CONTRIBUTION_SOURCE_CANONICAL.get(sourceInput);
  if (!source) throw new ContributionRequestError("Contribution source is not supported", 400, "INVALID_CONTRIBUTION_SOURCE");
  const purpose = typeof data?.purpose === "string" ? data.purpose.trim().toUpperCase() : "";
  if (!VALID_CONTRIBUTION_PURPOSES.has(purpose)) {
    throw new ContributionRequestError("Contribution purpose is not supported", 400, "INVALID_CONTRIBUTION_PURPOSE");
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
    const fundPoolId = allocation.fundPoolId.trim().toLowerCase();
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

  return { referenceCode, source, purpose, totalCents, allocations, allocationIds };
}

async function persistContribution(data, isSimulated) {
  const { referenceCode, source, purpose, totalCents, allocations, allocationIds } = normalizeContributionInput(data);
  try {
    return await prisma.$transaction(async (tx) => {
      const existing = await tx.contribution.findUnique({ where: { referenceCode } });
      if (existing) throw duplicateReferenceError();

      const pools = await tx.fundPool.findMany({
        where: { id: { in: [...allocationIds] } },
        select: { id: true, name: true },
      });
      const existingPoolIds = new Set(pools.map((pool) => pool.id.toLowerCase()));
      const unknownPool = [...allocationIds].find((id) => !existingPoolIds.has(id));
      if (unknownPool) {
        throw new ContributionRequestError(`Unknown fund pool: ${unknownPool}`, 400, "UNKNOWN_FUND_POOL");
      }
      const unsupportedPool = pools.find((pool) => !FUND_POOL_NAMES.has(String(pool.name || "").trim().toUpperCase()));
      if (unsupportedPool) {
        throw new ContributionRequestError("Allocation references an unsupported fund pool", 400, "UNSUPPORTED_FUND_POOL");
      }

      return tx.contribution.create({
        data: {
          referenceCode,
          source,
          purpose,
          totalAmount: centsToAmount(totalCents),
          // This demo ledger's contribution and public totals are denominated in INR.
          currency: "INR",
          isSimulated,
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

async function createContribution(data) {
  // The public controller calls this ordinary path. Client-provided markers are ignored.
  return persistContribution(data, false);
}

async function createSimulatedContribution(data) {
  // This internal demo/test path is not exposed by the HTTP controller.
  if (process.env.NODE_ENV !== "test" && process.env.LOVEALL_DEMO_MODE !== "true") {
    throw new ContributionRequestError("Simulated contributions are available only in demo or test mode", 403, "SIMULATED_CONTRIBUTION_DISABLED");
  }
  return persistContribution(data, true);
}

async function updateContribution(id, data) {
  try {
    return await prisma.$transaction(async (tx) => {
      const current = await tx.contribution.findUnique({
        where: { id },
        include: { allocations: true },
      });
      if (!current) throw new ContributionRequestError("Contribution not found", 404, "CONTRIBUTION_NOT_FOUND");

      const normalized = normalizeContributionInput({
        referenceCode: data.referenceCode ?? current.referenceCode,
        source: data.source ?? current.source,
        purpose: data.purpose ?? current.purpose,
        totalAmount: data.totalAmount ?? current.totalAmount.toString(),
        allocations: data.allocations ?? current.allocations.map((allocation) => ({
          fundPoolId: allocation.fundPoolId,
          amount: allocation.amount.toString(),
        })),
      });
      const pools = await tx.fundPool.findMany({
        where: { id: { in: [...normalized.allocationIds] } },
        select: { id: true, name: true },
      });
      const poolsById = new Map(pools.map((pool) => [pool.id.toLowerCase(), pool]));
      for (const allocation of normalized.allocations) {
        const pool = poolsById.get(allocation.fundPoolId);
        if (!pool) throw new ContributionRequestError(`Unknown fund pool: ${allocation.fundPoolId}`, 400, "UNKNOWN_FUND_POOL");
        if (!FUND_POOL_NAMES.has(String(pool.name || "").trim().toUpperCase())) {
          throw new ContributionRequestError("Allocation references an unsupported fund pool", 400, "UNSUPPORTED_FUND_POOL");
        }
      }

      await tx.contribution.update({
        where: { id },
        data: {
          referenceCode: normalized.referenceCode,
          source: normalized.source,
          purpose: normalized.purpose,
          totalAmount: centsToAmount(normalized.totalCents),
        },
      });
      await tx.contributionAllocation.deleteMany({ where: { contributionId: id } });
      return tx.contribution.update({
        where: { id },
        data: {
          allocations: {
            create: normalized.allocations.map(({ fundPoolId, amountCents }) => ({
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
  createSimulatedContribution,
  updateContribution,
  deleteContribution,
  listFundPools,
  createFundPool,
  updateFundPool,
  deleteFundPool,
  getFundPoolAllocations,
};
