-- Expense reporting is attached to a shared fund pool, not to an individual
-- donor contribution. This preserves pooled-fund semantics and avoids
-- pretending that particular donor rupees funded a particular purchase.

CREATE TABLE "pool_expenses" (
    "id" UUID NOT NULL,
    "organisation_id" UUID NOT NULL,
    "fund_pool_id" UUID NOT NULL,
    "programme_id" UUID,
    "amount" DECIMAL(14,2) NOT NULL,
    "currency" VARCHAR(3) NOT NULL DEFAULT 'INR',
    "category" VARCHAR(80) NOT NULL,
    "description" TEXT NOT NULL,
    "spent_at" TIMESTAMP(3) NOT NULL,
    "evidence_reference" VARCHAR(255),
    "is_simulated" BOOLEAN NOT NULL DEFAULT true,
    "created_by_user_id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pool_expenses_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "pool_expenses_amount_positive" CHECK ("amount" > 0),
    CONSTRAINT "pool_expenses_currency_format" CHECK ("currency" ~ '^[A-Z]{3}$'),
    CONSTRAINT "pool_expenses_organisation_id_fkey"
      FOREIGN KEY ("organisation_id") REFERENCES "Organisation"("id")
      ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "pool_expenses_fund_pool_id_fkey"
      FOREIGN KEY ("fund_pool_id") REFERENCES "fund_pools"("id")
      ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "pool_expenses_programme_id_fkey"
      FOREIGN KEY ("programme_id") REFERENCES "Programme"("id")
      ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "pool_expenses_created_by_user_id_fkey"
      FOREIGN KEY ("created_by_user_id") REFERENCES "users"("id")
      ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE INDEX "pool_expenses_organisation_spent_at_idx"
  ON "pool_expenses" ("organisation_id", "spent_at" DESC);
CREATE INDEX "pool_expenses_fund_pool_id_idx"
  ON "pool_expenses" ("fund_pool_id");
CREATE INDEX "pool_expenses_programme_id_idx"
  ON "pool_expenses" ("programme_id");
CREATE INDEX "pool_expenses_is_simulated_idx"
  ON "pool_expenses" ("is_simulated");

CREATE TABLE "pool_expense_evidence" (
    "id" UUID NOT NULL,
    "pool_expense_id" UUID NOT NULL,
    "document_id" TEXT NOT NULL,
    "evidence_kind" VARCHAR(32) NOT NULL,
    "added_by_user_id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pool_expense_evidence_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "pool_expense_evidence_kind_check"
      CHECK ("evidence_kind" IN ('INVOICE', 'RECEIPT', 'BANK_RECORD', 'PROGRAMME_RECORD', 'OTHER')),
    CONSTRAINT "pool_expense_evidence_expense_id_fkey"
      FOREIGN KEY ("pool_expense_id") REFERENCES "pool_expenses"("id")
      ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "pool_expense_evidence_document_id_fkey"
      FOREIGN KEY ("document_id") REFERENCES "Document"("id")
      ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "pool_expense_evidence_added_by_user_id_fkey"
      FOREIGN KEY ("added_by_user_id") REFERENCES "users"("id")
      ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "pool_expense_evidence_unique_document"
      UNIQUE ("pool_expense_id", "document_id")
);

CREATE INDEX "pool_expense_evidence_pool_expense_id_idx"
  ON "pool_expense_evidence" ("pool_expense_id");
