const prisma = require("../database/prisma");

const UUID_REGEX = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;

async function getPublicOrganisations(filters = {}, pagination = {}) {
  const { page = 1, limit = 10 } = pagination;
  const skip = (page - 1) * limit;
  const take = limit;

  const where = { status: "ACTIVE" };
  if (filters.search) {
    where.OR = [
      { legalName: { contains: filters.search, mode: "insensitive" } },
      { displayName: { contains: filters.search, mode: "insensitive" } },
      { registrationNumber: { contains: filters.search, mode: "insensitive" } },
    ];
  }

  const [organisations, total] = await Promise.all([
    prisma.organisation.findMany({
      where,
      skip,
      take,
      select: {
        id: true,
        legalName: true,
        displayName: true,
        organisationType: true,
        registrationNumber: true,
        officialEmail: true,
        phone: true,
        address: true,
        city: true,
        state: true,
        website: true,
      },
      orderBy: { legalName: "asc" },
    }),
    prisma.organisation.count({ where }),
  ]);

  return { data: organisations, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
}

async function getPublicOrganisationById(id) {
  return prisma.organisation.findFirst({
    where: { id, status: "ACTIVE" },
    select: {
      id: true,
      legalName: true,
      displayName: true,
      organisationType: true,
      legalForm: true,
      registrationNumber: true,
      officialEmail: true,
      phone: true,
      address: true,
      city: true,
      state: true,
      pincode: true,
      website: true,
      createdAt: true,
    },
  });
}

async function getPublicProgrammes(filters = {}, pagination = {}) {
  const { page = 1, limit = 10 } = pagination;
  const skip = (page - 1) * limit;
  const take = limit;

  const where = { status: "ACTIVE" };
  if (filters.organisationId && UUID_REGEX.test(filters.organisationId)) {
    where.organisationId = filters.organisationId;
  }
  if (filters.search) {
    where.OR = [
      { name: { contains: filters.search, mode: "insensitive" } },
      { description: { contains: filters.search, mode: "insensitive" } },
    ];
  }

  const [programmes, total] = await Promise.all([
    prisma.programme.findMany({
      where,
      skip,
      take,
      include: { organisation: { select: { id: true, legalName: true, displayName: true } } },
      orderBy: { startDate: "desc" },
    }),
    prisma.programme.count({ where }),
  ]);

  return { data: programmes, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
}

async function getPublicProgrammeById(id) {
  return prisma.programme.findFirst({
    where: { id, status: "ACTIVE" },
    include: { organisation: { select: { id: true, legalName: true, displayName: true, officialEmail: true } } },
  });
}

async function getPublicActivities(filters = {}, pagination = {}) {
  const { page = 1, limit = 10 } = pagination;
  const skip = (page - 1) * limit;
  const take = limit;

  const where = { impactState: { in: ["PLANNED", "IN_PROGRESS", "COMPLETED"] } };
  if (filters.programmeId && UUID_REGEX.test(filters.programmeId)) {
    where.programmeId = filters.programmeId;
  }
  if (filters.search) {
    where.OR = [
      { jobCode: { contains: filters.search, mode: "insensitive" } },
      { description: { contains: filters.search, mode: "insensitive" } },
      { locationGeneralised: { contains: filters.search, mode: "insensitive" } },
    ];
  }

  const [activities, total] = await Promise.all([
    prisma.activityEvent.findMany({
      where,
      skip,
      take,
      include: {
        programme: { select: { id: true, name: true, organisationId: true } },
        organisation: { select: { id: true, legalName: true, displayName: true } },
      },
      orderBy: { occurredAt: "asc" },
    }),
    prisma.activityEvent.count({ where }),
  ]);

  return { data: activities, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
}

async function getPublicActivityById(id) {
  return prisma.activityEvent.findFirst({
    where: { id, impactState: { in: ["PLANNED", "IN_PROGRESS", "COMPLETED"] } },
    include: {
      programme: { select: { id: true, name: true } },
      organisation: { select: { id: true, legalName: true, displayName: true } },
    },
  });
}

async function searchPublic(filters = {}, pagination = {}) {
  const { page = 1, limit = 10 } = pagination;
  const skip = (page - 1) * limit;
  const take = limit;
  const query = filters.q || "";

  const [organisations, programmes, activities] = await Promise.all([
    prisma.organisation.findMany({
      where: { status: "ACTIVE", OR: [{ legalName: { contains: query, mode: "insensitive" } }, { displayName: { contains: query, mode: "insensitive" } }] },
      take: 5,
      select: { id: true, legalName: true, displayName: true, organisationType: true, registrationNumber: true },
    }),
    prisma.programme.findMany({
      where: { status: "ACTIVE", OR: [{ name: { contains: query, mode: "insensitive" } }, { description: { contains: query, mode: "insensitive" } }] },
      take: 5,
      include: { organisation: { select: { id: true, legalName: true, displayName: true } } },
    }),
    prisma.activityEvent.findMany({
      where: { impactState: { in: ["PLANNED", "IN_PROGRESS", "COMPLETED"] }, OR: [{ jobCode: { contains: query, mode: "insensitive" } }, { description: { contains: query, mode: "insensitive" } }] },
      take: 5,
      include: { programme: { select: { id: true, name: true } } },
    }),
  ]);

  return {
    data: { organisations, programmes, activities },
    pagination: { page, limit, total: organisations.length + programmes.length + activities.length, totalPages: 1 },
  };
}

async function getPublicStats() {
  const [orgCount, programmeCount, activityCount] = await Promise.all([
    prisma.organisation.count({ where: { status: "ACTIVE" } }),
    prisma.programme.count({ where: { status: "ACTIVE" } }),
    prisma.activityEvent.count({ where: { impactState: { in: ["PLANNED", "IN_PROGRESS", "COMPLETED"] } } }),
  ]);

  return { organisations: orgCount, programmes: programmeCount, activities: activityCount };
}

const PUBLIC_FUND_POOLS = ["FOOD", "EDUCATION", "HEALTHCARE", "BIO_DIVERSITY", "OPERATIONS"];
const FUND_POOL_NAME_TO_PUBLIC_POOL = {
  FOOD: "FOOD",
  "FOOD FUND": "FOOD",
  EDUCATION: "EDUCATION",
  "EDUCATION FUND": "EDUCATION",
  HEALTHCARE: "HEALTHCARE",
  "HEALTHCARE FUND": "HEALTHCARE",
  "BIO_DIVERSITY": "BIO_DIVERSITY",
  "BIO DIVERSITY": "BIO_DIVERSITY",
  "BIO DIVERSITY FUND": "BIO_DIVERSITY",
  OPERATIONS: "OPERATIONS",
  "OPERATIONS FUND": "OPERATIONS",
};

function decimalCents(value) {
  const text = value == null ? "0" : String(value);
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(text);
  if (!match) throw new Error("A public financial aggregate contained an invalid amount");
  return BigInt(match[1]) * 100n + BigInt((match[2] || "").padEnd(2, "0"));
}

function centsString(cents) {
  return `${cents / 100n}.${String(cents % 100n).padStart(2, "0")}`;
}

async function getPublicTransparencyTotals() {
  const [received, allocations, disbursed] = await Promise.all([
    prisma.contribution.aggregate({
      where: { isSimulated: true },
      _sum: { totalAmount: true },
    }),
    prisma.contributionAllocation.findMany({
      where: { contribution: { isSimulated: true } },
      select: { amount: true, fundPool: { select: { name: true } } },
    }),
    prisma.disbursementSchedule.aggregate({
      where: {
        isSimulated: true,
        status: "PROCESSED",
        transfer: { isSimulated: true, status: "RELEASED" },
      },
      _sum: { amount: true },
    }),
  ]);

  const poolCents = new Map(PUBLIC_FUND_POOLS.map((pool) => [pool, 0n]));
  for (const allocation of allocations) {
    const pool = FUND_POOL_NAME_TO_PUBLIC_POOL[String(allocation.fundPool?.name || "").trim().toUpperCase()];
    if (poolCents.has(pool)) poolCents.set(pool, poolCents.get(pool) + decimalCents(allocation.amount));
  }
  const allocatedCents = [...poolCents.values()].reduce((sum, amount) => sum + amount, 0n);

  return {
    simulated: true,
    currency: "INR",
    receivedAmount: String(received._sum.totalAmount ?? "0"),
    allocatedAmount: centsString(allocatedCents),
    disbursedAmount: String(disbursed._sum.amount ?? "0"),
    allocations: PUBLIC_FUND_POOLS.map((pool) => ({ pool, amount: centsString(poolCents.get(pool)) })),
  };
}

module.exports = {
  getPublicOrganisations,
  getPublicOrganisationById,
  getPublicProgrammes,
  getPublicProgrammeById,
  getPublicActivities,
  getPublicActivityById,
  searchPublic,
  getPublicStats,
  getPublicTransparencyTotals,
};
