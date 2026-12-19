const { randomUUID } = require("node:crypto");
const { Prisma } = require("@prisma/client");
const prisma = require("../database/prisma");

const EVIDENCE_KINDS = new Set([
  "INVOICE",
  "RECEIPT",
  "BANK_RECORD",
  "PROGRAMME_RECORD",
  "OTHER",
]);

class PoolExpenseError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = "PoolExpenseError";
    this.statusCode = statusCode;
  }
}

function normalizeExpenseInput(input = {}) {
  const amount = String(input.amount ?? "").trim();
  const category = String(input.category ?? "").trim();
  const description = String(input.description ?? "").trim();
  const currency = String(input.currency ?? "INR").trim().toUpperCase();
  const spentAt = new Date(input.spentAt);
  const fundPoolId = String(input.fundPoolId ?? "").trim();
  const programmeId = input.programmeId ? String(input.programmeId).trim() : null;

  if (!/^(?:0|[1-9]\d{0,11})(?:\.\d{1,2})?$/.test(amount) || Number(amount) <= 0) {
    throw new PoolExpenseError("Amount must be positive and have at most two decimal places");
  }
  if (!category || category.length > 80) {
    throw new PoolExpenseError("Category is required and must be at most 80 characters");
  }
  if (!description || description.length > 1000) {
    throw new PoolExpenseError("Description is required and must be at most 1000 characters");
  }
  if (!/^[A-Z]{3}$/.test(currency)) {
    throw new PoolExpenseError("Currency must be a three-letter code");
  }
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(fundPoolId)) {
    throw new PoolExpenseError("A valid fundPoolId is required");
  }
  if (programmeId && !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(programmeId)) {
    throw new PoolExpenseError("programmeId must be a valid UUID");
  }
  if (!input.spentAt || Number.isNaN(spentAt.getTime())) {
    throw new PoolExpenseError("A valid spentAt date is required");
  }

  return {
    amount,
    category,
    description,
    currency,
    spentAt,
    fundPoolId,
    programmeId,
    evidenceReference: input.evidenceReference
      ? String(input.evidenceReference).trim().slice(0, 255)
      : null,
    isSimulated: input.isSimulated === undefined ? true : input.isSimulated,
  };
}

function mapRows(rows) {
  return rows.map((row) => ({
    ...row,
    amount: String(row.amount),
    evidenceCount: Number(row.evidenceCount || 0),
    verificationStatus: "NOT_INDEPENDENTLY_VERIFIED",
  }));
}

function validateOrganisationFilter(organisationId) {
  if (
    organisationId &&
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(organisationId)
  ) {
    throw new PoolExpenseError("organisationId must be a valid UUID");
  }
}

function createPoolExpenseService(db) {
  async function createExpense(input, actor) {
    const data = normalizeExpenseInput(input);
    const organisationId = actor?.organisationId;
    if (!organisationId) {
      throw new PoolExpenseError("Your account must be linked to an organisation", 403);
    }
    if (typeof data.isSimulated !== "boolean") {
      throw new PoolExpenseError("isSimulated must be a boolean");
    }

    if (data.programmeId) {
      const programme = await db.$queryRaw(Prisma.sql`
        SELECT "id"
        FROM "Programme"
        WHERE "id" = ${data.programmeId}::uuid
          AND "organisationId" = ${organisationId}::uuid
        LIMIT 1
      `);
      if (!programme.length) {
        throw new PoolExpenseError("Programme not found for your organisation", 404);
      }
    }

    const rows = await db.$queryRaw(Prisma.sql`
      INSERT INTO "pool_expenses" (
        "id", "organisation_id", "fund_pool_id", "programme_id", "amount",
        "currency", "category", "description", "spent_at",
        "evidence_reference", "is_simulated", "created_by_user_id"
      )
      VALUES (
        ${randomUUID()}::uuid, ${organisationId}::uuid, ${data.fundPoolId}::uuid,
        ${data.programmeId}::uuid, ${data.amount}::decimal,
        ${data.currency}, ${data.category}, ${data.description},
        ${data.spentAt}, ${data.evidenceReference}, ${data.isSimulated},
        ${actor.id}::uuid
      )
      RETURNING
        "id", "fund_pool_id" AS "fundPoolId", "programme_id" AS "programmeId",
        "amount"::text AS "amount", "currency", "category", "description",
        "spent_at" AS "spentAt", "is_simulated" AS "isSimulated",
        "created_at" AS "createdAt"
    `);

    return {
      ...rows[0],
      verificationStatus: "NOT_INDEPENDENTLY_VERIFIED",
      evidenceCount: 0,
    };
  }

  async function listOrganisationExpenses(actor, pagination = {}) {
    const organisationId = actor?.organisationId;
    if (!organisationId) {
      throw new PoolExpenseError("Your account must be linked to an organisation", 403);
    }

    const page = Math.max(1, Number.parseInt(pagination.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(pagination.limit, 10) || 25));
    const offset = (page - 1) * limit;
    const rows = await db.$queryRaw(Prisma.sql`
      SELECT
        e."id", e."fund_pool_id" AS "fundPoolId", p."name" AS "fundPoolName",
        e."programme_id" AS "programmeId", pr."name" AS "programmeName",
        e."amount"::text AS "amount", e."currency", e."category",
        e."description", e."spent_at" AS "spentAt",
        e."is_simulated" AS "isSimulated",
        (SELECT COUNT(*)::int FROM "pool_expense_evidence" ev
          WHERE ev."pool_expense_id" = e."id") AS "evidenceCount",
        e."created_at" AS "createdAt"
      FROM "pool_expenses" e
      JOIN "fund_pools" p ON p."id" = e."fund_pool_id"
      LEFT JOIN "Programme" pr ON pr."id" = e."programme_id"
      WHERE e."organisation_id" = ${organisationId}::uuid
      ORDER BY e."spent_at" DESC, e."created_at" DESC
      LIMIT ${limit} OFFSET ${offset}
    `);
    const countRows = await db.$queryRaw(Prisma.sql`
      SELECT COUNT(*)::int AS "total"
      FROM "pool_expenses"
      WHERE "organisation_id" = ${organisationId}::uuid
    `);

    return {
      data: mapRows(rows),
      pagination: {
        page,
        limit,
        total: Number(countRows[0]?.total || 0),
        totalPages: Math.ceil(Number(countRows[0]?.total || 0) / limit),
      },
    };
  }

  async function getPublicTraceability(filters = {}, pagination = {}) {
    validateOrganisationFilter(filters.organisationId);
    const page = Math.max(1, Number.parseInt(pagination.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(pagination.limit, 10) || 25));
    const offset = (page - 1) * limit;
    const orgFilter = filters.organisationId
      ? Prisma.sql`AND e."organisation_id" = ${filters.organisationId}::uuid`
      : Prisma.empty;

    const [expenses, totals, categories, counts] = await Promise.all([
      db.$queryRaw(Prisma.sql`
        SELECT
          e."id", e."fund_pool_id" AS "fundPoolId", p."name" AS "fundPoolName",
          e."programme_id" AS "programmeId", pr."name" AS "programmeName",
          e."amount"::text AS "amount", e."currency", e."category",
          e."spent_at" AS "spentAt",
          (SELECT COUNT(*)::int FROM "pool_expense_evidence" ev
            WHERE ev."pool_expense_id" = e."id") AS "evidenceCount"
        FROM "pool_expenses" e
        JOIN "Organisation" o ON o."id" = e."organisation_id"
        JOIN "fund_pools" p ON p."id" = e."fund_pool_id"
        LEFT JOIN "Programme" pr ON pr."id" = e."programme_id"
        WHERE o."status" = 'ACTIVE'
          AND e."is_simulated" = false
          ${orgFilter}
        ORDER BY e."spent_at" DESC
        LIMIT ${limit} OFFSET ${offset}
      `),
      db.$queryRaw(Prisma.sql`
        SELECT
          e."currency",
          SUM(e."amount")::text AS "reportedExpenseAmount",
          COUNT(*)::int AS "expenseCount",
          COUNT(*) FILTER (
            WHERE EXISTS (
              SELECT 1 FROM "pool_expense_evidence" ev
              WHERE ev."pool_expense_id" = e."id"
            )
          )::int AS "expensesWithEvidence"
        FROM "pool_expenses" e
        JOIN "Organisation" o ON o."id" = e."organisation_id"
        WHERE o."status" = 'ACTIVE'
          AND e."is_simulated" = false
          ${orgFilter}
        GROUP BY e."currency"
        ORDER BY e."currency"
      `),
      db.$queryRaw(Prisma.sql`
        SELECT
          e."currency", e."category",
          SUM(e."amount")::text AS "reportedExpenseAmount",
          COUNT(*)::int AS "expenseCount"
        FROM "pool_expenses" e
        JOIN "Organisation" o ON o."id" = e."organisation_id"
        WHERE o."status" = 'ACTIVE'
          AND e."is_simulated" = false
          ${orgFilter}
        GROUP BY e."currency", e."category"
        ORDER BY e."currency", e."category"
      `),
      db.$queryRaw(Prisma.sql`
        SELECT COUNT(*)::int AS "total"
        FROM "pool_expenses" e
        JOIN "Organisation" o ON o."id" = e."organisation_id"
        WHERE o."status" = 'ACTIVE'
          AND e."is_simulated" = false
          ${orgFilter}
      `),
    ]);

    return {
      data: mapRows(expenses),
      summary: {
        byCurrency: totals.map((row) => {
          const expenseCount = Number(row.expenseCount || 0);
          const expensesWithEvidence = Number(row.expensesWithEvidence || 0);
          return {
            ...row,
            reportedExpenseAmount: String(row.reportedExpenseAmount),
            expenseCount,
            expensesWithEvidence,
            expensesWithoutEvidence: expenseCount - expensesWithEvidence,
            independentlyVerifiedExpenseAmount: "0",
            verificationStatus: "NOT_INDEPENDENTLY_VERIFIED",
          };
        }),
        byCategory: categories.map((row) => ({
          ...row,
          reportedExpenseAmount: String(row.reportedExpenseAmount),
        })),
        note: "Figures include non-simulated expense records marked as reported. Evidence presence does not establish independent verification.",
      },
      pagination: {
        page,
        limit,
        total: Number(counts[0]?.total || 0),
        totalPages: Math.ceil(Number(counts[0]?.total || 0) / limit),
      },
    };
  }

  async function attachEvidence({ expenseId, documentId, evidenceKind }, actor) {
    const organisationId = actor?.organisationId;
    if (!organisationId) {
      throw new PoolExpenseError("Your account must be linked to an organisation", 403);
    }
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(expenseId || "")) {
      throw new PoolExpenseError("A valid expense id is required");
    }
    if (!documentId || String(documentId).length > 255) {
      throw new PoolExpenseError("A valid documentId is required");
    }
    const kind = String(evidenceKind || "").trim().toUpperCase();
    if (!EVIDENCE_KINDS.has(kind)) {
      throw new PoolExpenseError(`evidenceKind must be one of: ${[...EVIDENCE_KINDS].join(", ")}`);
    }

    const rows = await db.$queryRaw(Prisma.sql`
      INSERT INTO "pool_expense_evidence" (
        "id", "pool_expense_id", "document_id", "evidence_kind", "added_by_user_id"
      )
      SELECT ${randomUUID()}::uuid, e."id", d."id", ${kind}, ${actor.id}::uuid
      FROM "pool_expenses" e
      JOIN "Document" d ON d."id" = ${String(documentId)}
      JOIN "users" uploader ON uploader."id" = d."uploadedById"::uuid
      WHERE e."id" = ${expenseId}::uuid
        AND e."organisation_id" = ${organisationId}::uuid
        AND uploader."organisationId" = ${organisationId}::uuid
        AND d."isLatest" = true
      RETURNING
        "id", "pool_expense_id" AS "expenseId",
        "evidence_kind" AS "evidenceKind", "created_at" AS "createdAt"
    `);

    if (!rows.length) {
      throw new PoolExpenseError(
        "Expense or current organisation document not found",
        404
      );
    }
    return rows[0];
  }

  return {
    createExpense,
    listOrganisationExpenses,
    getPublicTraceability,
    attachEvidence,
  };
}

const service = createPoolExpenseService(prisma);

module.exports = {
  ...service,
  createPoolExpenseService,
  normalizeExpenseInput,
  PoolExpenseError,
};
