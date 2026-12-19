-- CreateEnum
CREATE TYPE "RegistrationType" AS ENUM ('TRUST_DEED', 'SOCIETY_CERTIFICATE', 'SECTION_8_CERTIFICATE', 'CSR1', 'TWELVE_AB', 'EIGHTY_G', 'FCRA');

-- CreateEnum
CREATE TYPE "RegistrationVerificationStatus" AS ENUM ('PENDING', 'VERIFIED', 'REJECTED', 'EXPIRED');

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "organisationId" UUID,
ADD COLUMN     "organisationMembershipStatus" TEXT DEFAULT 'NOT_LINKED',
ADD COLUMN     "organisationRole" TEXT;

-- CreateTable
CREATE TABLE "OrganisationRegistration" (
    "id" TEXT NOT NULL,
    "organisationId" UUID NOT NULL,
    "registrationType" "RegistrationType" NOT NULL,
    "registrationNumber" TEXT NOT NULL,
    "issuingAuthority" TEXT,
    "validFrom" TIMESTAMP(3),
    "validUntil" TIMESTAMP(3),
    "imageKitFileId" TEXT NOT NULL,
    "imageKitFilePath" TEXT NOT NULL,
    "documentName" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "fileSize" INTEGER NOT NULL,
    "verificationStatus" "RegistrationVerificationStatus" NOT NULL DEFAULT 'PENDING',
    "submittedBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OrganisationRegistration_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Organisation" (
    "id" UUID NOT NULL,
    "legalName" VARCHAR(255) NOT NULL,
    "displayName" TEXT,
    "organisationType" TEXT NOT NULL,
    "legalForm" TEXT NOT NULL,
    "registrationNumber" TEXT NOT NULL,
    "officialEmail" TEXT NOT NULL,
    "phone" TEXT,
    "address" TEXT,
    "city" TEXT,
    "state" TEXT,
    "pincode" TEXT,
    "website" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING_REVIEW',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Organisation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "OrganisationRegistration_imageKitFileId_key" ON "OrganisationRegistration"("imageKitFileId");

-- CreateIndex
CREATE INDEX "OrganisationRegistration_organisationId_idx" ON "OrganisationRegistration"("organisationId");

-- CreateIndex
CREATE UNIQUE INDEX "Organisation_registrationNumber_key" ON "Organisation"("registrationNumber");

-- AddForeignKey
ALTER TABLE "OrganisationRegistration" ADD CONSTRAINT "OrganisationRegistration_organisationId_fkey" FOREIGN KEY ("organisationId") REFERENCES "Organisation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_organisationId_fkey" FOREIGN KEY ("organisationId") REFERENCES "Organisation"("id") ON DELETE SET NULL ON UPDATE CASCADE;
