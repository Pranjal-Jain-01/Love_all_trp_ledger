-- Add nullable ownership/provenance links. Existing rows are not assigned
-- invented organisations or contribution allocations.
ALTER TABLE "contributions"
  ALTER COLUMN "is_simulated" SET DEFAULT false,
  ADD COLUMN "currency" TEXT NOT NULL DEFAULT 'INR';

ALTER TABLE "FundingSource"
  ADD COLUMN "is_simulated" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "organisationId" UUID,
  ADD COLUMN "originAllocationId" UUID;

ALTER TABLE "Partner"
  ADD COLUMN "organisationId" UUID;

CREATE INDEX "FundingSource_organisationId_idx"
  ON "FundingSource"("organisationId");

CREATE UNIQUE INDEX "FundingSource_originAllocationId_key"
  ON "FundingSource"("originAllocationId");

CREATE INDEX "Partner_organisationId_idx"
  ON "Partner"("organisationId");

ALTER TABLE "FundingSource"
  ADD CONSTRAINT "FundingSource_organisationId_fkey"
    FOREIGN KEY ("organisationId") REFERENCES "Organisation"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT "FundingSource_originAllocationId_fkey"
    FOREIGN KEY ("originAllocationId") REFERENCES "contribution_allocations"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "Partner"
  ADD CONSTRAINT "Partner_organisationId_fkey"
    FOREIGN KEY ("organisationId") REFERENCES "Organisation"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;
