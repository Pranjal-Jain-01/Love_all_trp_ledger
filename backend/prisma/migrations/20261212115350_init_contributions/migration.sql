-- CreateTable
CREATE TABLE "contributions" (
    "id" UUID NOT NULL,
    "reference_code" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "purpose" TEXT NOT NULL,
    "total_amount" DECIMAL(14,2) NOT NULL,
    "is_simulated" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "contributions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fund_pools" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,

    CONSTRAINT "fund_pools_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contribution_allocations" (
    "id" UUID NOT NULL,
    "contribution_id" UUID NOT NULL,
    "fund_pool_id" UUID NOT NULL,
    "amount" DECIMAL(14,2) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "contribution_allocations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "contributions_reference_code_key" ON "contributions"("reference_code");

-- CreateIndex
CREATE UNIQUE INDEX "fund_pools_name_key" ON "fund_pools"("name");

-- CreateIndex
CREATE UNIQUE INDEX "contribution_allocations_contribution_id_fund_pool_id_key" ON "contribution_allocations"("contribution_id", "fund_pool_id");

-- AddForeignKey
ALTER TABLE "contribution_allocations" ADD CONSTRAINT "contribution_allocations_contribution_id_fkey" FOREIGN KEY ("contribution_id") REFERENCES "contributions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contribution_allocations" ADD CONSTRAINT "contribution_allocations_fund_pool_id_fkey" FOREIGN KEY ("fund_pool_id") REFERENCES "fund_pools"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
