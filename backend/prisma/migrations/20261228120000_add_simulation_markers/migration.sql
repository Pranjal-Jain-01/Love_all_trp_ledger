-- Existing operational records are never inferred to be synthetic.
-- PostgreSQL applies DEFAULT false to every existing row and to future inserts.
ALTER TABLE "ActivityEvent"
  ADD COLUMN "is_simulated" BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE "Transfer"
  ADD COLUMN "is_simulated" BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE "DisbursementSchedule"
  ADD COLUMN "is_simulated" BOOLEAN NOT NULL DEFAULT false;
