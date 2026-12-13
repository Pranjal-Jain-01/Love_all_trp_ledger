-- CreateEnum
CREATE TYPE "FundingSourceType" AS ENUM ('DOMESTIC_DONATION', 'CORPORATE_CSR', 'FOREIGN_CONTRIBUTION');

-- CreateEnum
CREATE TYPE "FundingPurpose" AS ENUM ('FOOD', 'EDUCATION', 'HEALTHCARE', 'BIO_DIVERSITY', 'OPERATIONS');

-- CreateEnum
CREATE TYPE "RegistrationStatus" AS ENUM ('PENDING', 'VERIFIED', 'REJECTED');

-- CreateEnum
CREATE TYPE "CertificateStatus" AS ENUM ('NOT_REQUIRED', 'PENDING', 'VERIFIED', 'REJECTED');

-- CreateEnum
CREATE TYPE "TransferStatus" AS ENUM ('PROPOSED', 'RELEASED', 'REJECTED');

-- CreateTable
CREATE TABLE "FundingSource" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "sourceType" "FundingSourceType" NOT NULL,
    "allowedPurposes" "FundingPurpose"[] DEFAULT ARRAY[]::"FundingPurpose"[],
    "availableBalance" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FundingSource_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Partner" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "registrationStatus" "RegistrationStatus" NOT NULL DEFAULT 'PENDING',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "eligiblePurposes" "FundingPurpose"[] DEFAULT ARRAY[]::"FundingPurpose"[],
    "csr1Status" "CertificateStatus" NOT NULL DEFAULT 'NOT_REQUIRED',
    "twelveABStatus" "CertificateStatus" NOT NULL DEFAULT 'NOT_REQUIRED',
    "eightyGStatus" "CertificateStatus" NOT NULL DEFAULT 'NOT_REQUIRED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Partner_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Transfer" (
    "id" TEXT NOT NULL,
    "sourceId" TEXT NOT NULL,
    "partnerId" TEXT NOT NULL,
    "purpose" "FundingPurpose" NOT NULL,
    "amount" DECIMAL(14,2) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "isOnwardTransfer" BOOLEAN NOT NULL DEFAULT true,
    "status" "TransferStatus" NOT NULL DEFAULT 'REJECTED',
    "rejectionReason" TEXT,
    "validationErrors" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "checkedAt" TIMESTAMP(3),
    "releasedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Transfer_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "FundingSource_sourceType_idx" ON "FundingSource"("sourceType");

-- CreateIndex
CREATE INDEX "Partner_registrationStatus_idx" ON "Partner"("registrationStatus");

-- CreateIndex
CREATE INDEX "Transfer_sourceId_idx" ON "Transfer"("sourceId");

-- CreateIndex
CREATE INDEX "Transfer_partnerId_idx" ON "Transfer"("partnerId");

-- CreateIndex
CREATE INDEX "Transfer_status_idx" ON "Transfer"("status");

-- CreateIndex
CREATE INDEX "Transfer_createdAt_idx" ON "Transfer"("createdAt");

-- AddForeignKey
ALTER TABLE "Transfer" ADD CONSTRAINT "Transfer_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "FundingSource"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Transfer" ADD CONSTRAINT "Transfer_partnerId_fkey" FOREIGN KEY ("partnerId") REFERENCES "Partner"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
