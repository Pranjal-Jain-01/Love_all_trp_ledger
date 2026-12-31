const fs = require("node:fs");
const path = require("node:path");
const { PGlite } = require("@electric-sql/pglite");

const migrationPath = path.join(
  __dirname,
  "../../prisma/migrations/20261228120000_add_simulation_markers/migration.sql"
);
const migrationSql = fs.readFileSync(migrationPath, "utf8");

async function createPreMigrationDatabase() {
  const db = new PGlite();
  await db.exec(`
    CREATE TABLE "ActivityEvent" (
      "id" UUID PRIMARY KEY,
      "impactState" TEXT NOT NULL,
      "quantity" NUMERIC(12,2)
    );
    CREATE TABLE "Attestation" (
      "id" UUID PRIMARY KEY,
      "activityId" UUID NOT NULL REFERENCES "ActivityEvent"("id"),
      "level" TEXT NOT NULL,
      "decision" TEXT NOT NULL
    );
    CREATE TABLE "Transfer" (
      "id" TEXT PRIMARY KEY,
      "amount" NUMERIC(14,2) NOT NULL,
      "currency" TEXT NOT NULL DEFAULT 'INR',
      "status" TEXT NOT NULL
    );
    CREATE TABLE "DisbursementSchedule" (
      "id" TEXT PRIMARY KEY,
      "transferId" TEXT NOT NULL REFERENCES "Transfer"("id"),
      "amount" NUMERIC(19,4) NOT NULL,
      "status" TEXT NOT NULL,
      "processedAt" TIMESTAMP(3)
    );
    CREATE TABLE "contributions" (
      "id" TEXT PRIMARY KEY,
      "is_simulated" BOOLEAN NOT NULL DEFAULT true
    );
    CREATE TABLE "contribution_allocations" (
      "id" TEXT PRIMARY KEY,
      "contribution_id" TEXT NOT NULL REFERENCES "contributions"("id"),
      "amount" NUMERIC(14,2) NOT NULL
    );

    INSERT INTO "ActivityEvent" VALUES ('10000000-0000-4000-8000-000000000001', 'VERIFIED', 12.00);
    INSERT INTO "Attestation" VALUES ('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'SUPERVISOR_REVIEW', 'APPROVE');
    INSERT INTO "Transfer" VALUES ('existing-transfer', 100.00, 'INR', 'RELEASED');
    INSERT INTO "DisbursementSchedule" VALUES ('existing-schedule', 'existing-transfer', 25.00, 'PROCESSED', '2026-12-28 10:00:00');
    INSERT INTO "contributions" VALUES ('seed-contribution-non-sim-1', false), ('seed-contribution-non-sim-2', false), ('seed-contribution-sim', true);
    INSERT INTO "contribution_allocations" VALUES ('allocation-1', 'seed-contribution-non-sim-1', 50.00), ('allocation-2', 'seed-contribution-non-sim-2', 25.00), ('allocation-3', 'seed-contribution-sim', 10.00);
  `);
  return db;
}

describe("simulation marker migration in isolated PostgreSQL", () => {
  test("backfills existing records false, preserves data and relationships, and defaults new records false", async () => {
    const db = await createPreMigrationDatabase();
    try {
      const before = {
        activities: (await db.query('SELECT "id", "impactState", "quantity"::text AS "quantity" FROM "ActivityEvent"')).rows,
        attestations: (await db.query('SELECT * FROM "Attestation"')).rows,
        transfers: (await db.query('SELECT "id", "amount"::text AS "amount", "currency", "status" FROM "Transfer"')).rows,
        schedules: (await db.query('SELECT "id", "transferId", "amount"::text AS "amount", "status", "processedAt" FROM "DisbursementSchedule"')).rows,
        allocations: (await db.query('SELECT * FROM "contribution_allocations" ORDER BY "id"')).rows,
      };

      await db.exec(migrationSql);

      for (const table of ["ActivityEvent", "Transfer", "DisbursementSchedule"]) {
        const rows = (await db.query(`SELECT "is_simulated" FROM "${table}"`)).rows;
        expect(rows).toHaveLength(1);
        expect(rows[0].is_simulated).toBe(false);
      }
      expect((await db.query('SELECT "id", "impactState", "quantity"::text AS "quantity" FROM "ActivityEvent"')).rows).toEqual(before.activities);
      expect((await db.query('SELECT * FROM "Attestation"')).rows).toEqual(before.attestations);
      expect((await db.query('SELECT "id", "amount"::text AS "amount", "currency", "status" FROM "Transfer"')).rows).toEqual(before.transfers);
      expect((await db.query('SELECT "id", "transferId", "amount"::text AS "amount", "status", "processedAt" FROM "DisbursementSchedule"')).rows).toEqual(before.schedules);
      expect((await db.query('SELECT * FROM "contribution_allocations" ORDER BY "id"')).rows).toEqual(before.allocations);

      await db.exec(`
        INSERT INTO "ActivityEvent" ("id", "impactState", "quantity") VALUES ('10000000-0000-4000-8000-000000000002', 'NOT_SUBMITTED', 1.00);
        INSERT INTO "Transfer" ("id", "amount", "status") VALUES ('default-transfer', 20.00, 'RELEASED');
        INSERT INTO "DisbursementSchedule" ("id", "transferId", "amount", "status") VALUES ('default-schedule', 'default-transfer', 10.00, 'PENDING');
      `);
      expect((await db.query('SELECT "is_simulated" FROM "ActivityEvent" WHERE "id" = \'10000000-0000-4000-8000-000000000002\'')).rows[0].is_simulated).toBe(false);
      expect((await db.query('SELECT "is_simulated" FROM "Transfer" WHERE "id" = \'default-transfer\'')).rows[0].is_simulated).toBe(false);
      expect((await db.query('SELECT "is_simulated" FROM "DisbursementSchedule" WHERE "id" = \'default-schedule\'')).rows[0].is_simulated).toBe(false);
    } finally {
      await db.close();
    }
  });

  test("synthetic filters exclude old seed rows and require matching markers, states, and attestations", async () => {
    const db = await createPreMigrationDatabase();
    try {
      await db.exec(migrationSql);
      await db.exec(`
        INSERT INTO "ActivityEvent" ("id", "impactState", "quantity", "is_simulated") VALUES
          ('10000000-0000-4000-8000-000000000002', 'PENDING_REVIEW', 3.00, true),
          ('10000000-0000-4000-8000-000000000003', 'REJECTED', 2.00, true),
          ('10000000-0000-4000-8000-000000000004', 'VERIFIED', 4.00, true),
          ('10000000-0000-4000-8000-000000000005', 'VERIFIED', 5.00, true);
        INSERT INTO "Attestation" VALUES
          ('20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000002', 'SUPERVISOR_REVIEW', 'APPROVE'),
          ('20000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000003', 'SUPERVISOR_REVIEW', 'REJECT'),
          ('20000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000004', 'SUPERVISOR_REVIEW', 'APPROVE'),
          ('20000000-0000-4000-8000-000000000005', '10000000-0000-4000-8000-000000000005', 'SUPERVISOR_REVIEW', 'REJECT');
        INSERT INTO "Transfer" ("id", "amount", "status", "is_simulated") VALUES
          ('synthetic-transfer', 20.00, 'RELEASED', true),
          ('non-sim-transfer', 20.00, 'RELEASED', false),
          ('proposed-transfer', 20.00, 'PROPOSED', true);
        INSERT INTO "DisbursementSchedule" ("id", "transferId", "amount", "status", "is_simulated") VALUES
          ('mixed-schedule-marker', 'synthetic-transfer', 2.00, 'PROCESSED', false),
          ('mixed-transfer-marker', 'non-sim-transfer', 3.00, 'PROCESSED', true),
          ('pending-synthetic-schedule', 'synthetic-transfer', 4.00, 'PENDING', true),
          ('valid-synthetic-schedule', 'synthetic-transfer', 6.00, 'PROCESSED', true),
          ('proposed-parent-schedule', 'proposed-transfer', 7.00, 'PROCESSED', true);
        INSERT INTO "contributions" ("id", "is_simulated") VALUES ('new-synthetic-contribution', true);
        INSERT INTO "contribution_allocations" VALUES ('allocation-new-synthetic', 'new-synthetic-contribution', 12.00);
      `);

      const contributionTotals = await db.query(`
        SELECT COALESCE(SUM(ca."amount"), 0)::text AS total
        FROM "contribution_allocations" ca
        JOIN "contributions" c ON c."id" = ca."contribution_id"
        WHERE c."is_simulated" = true
      `);
      expect(contributionTotals.rows[0].total).toBe("22.00");

      const approvedActivities = await db.query(`
        SELECT COUNT(*)::int AS count, COALESCE(SUM(a."quantity"), 0)::text AS quantity
        FROM "ActivityEvent" a
        WHERE a."is_simulated" = true AND a."impactState" = 'VERIFIED'
          AND EXISTS (
            SELECT 1 FROM "Attestation" r
            WHERE r."activityId" = a."id"
              AND r."level" = 'SUPERVISOR_REVIEW' AND r."decision" = 'APPROVE'
          )
      `);
      expect(approvedActivities.rows[0]).toEqual({ count: 1, quantity: "4.00" });

      const eligibleSchedules = await db.query(`
        SELECT d."id"
        FROM "DisbursementSchedule" d
        JOIN "Transfer" t ON t."id" = d."transferId"
        WHERE d."is_simulated" = true AND d."status" = 'PROCESSED' AND d."amount" > 0
          AND t."is_simulated" = true AND t."status" = 'RELEASED'
        ORDER BY d."id"
      `);
      expect(eligibleSchedules.rows.map((row) => row.id)).toEqual(["valid-synthetic-schedule"]);
    } finally {
      await db.close();
    }
  });
});
