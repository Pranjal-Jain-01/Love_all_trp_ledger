
require("dotenv").config();

// Reuse your existing Prisma Client connection
const prisma = require("../src/database/prisma");

// ---------------------------------------
// MOCK FUNDING SOURCES
// ---------------------------------------

const fundingSources = [
  {
    id: "seed-general-fund",
    name: "General Fund",
    sourceType: "DOMESTIC_DONATION",

    allowedPurposes: [
      "FOOD",
      "EDUCATION",
      "HEALTHCARE",
      "BIO_DIVERSITY",
      "OPERATIONS"
    ],

    availableBalance: "100000.00",
    currency: "INR",
    isActive: true
  },

  {
    id: "seed-corporate-csr",
    name: "Corporate CSR Fund",
    sourceType: "CORPORATE_CSR",

    allowedPurposes: [
      "EDUCATION",
      "HEALTHCARE",
      "BIO_DIVERSITY"
    ],

    availableBalance: "200000.00",
    currency: "INR",
    isActive: true
  },

  {
    id: "seed-foreign-fund",
    name: "Foreign Contribution Fund",
    sourceType: "FOREIGN_CONTRIBUTION",

    allowedPurposes: [],

    availableBalance: "150000.00",
    currency: "INR",
    isActive: true
  }
];

// ---------------------------------------
// MOCK PARTNERS
// ---------------------------------------

const partners = [
  {
    id: "seed-education-partner",
    name: "Education Partner",

    registrationStatus: "VERIFIED",
    isActive: true,

    eligiblePurposes: [
      "EDUCATION"
    ],

    csr1Status: "VERIFIED",
    twelveABStatus: "VERIFIED",
    eightyGStatus: "VERIFIED"
  },

  {
    id: "seed-healthcare-pending",
    name: "Healthcare Partner",

    registrationStatus: "PENDING",
    isActive: true,

    eligiblePurposes: [
      "HEALTHCARE"
    ],

    csr1Status: "PENDING",
    twelveABStatus: "PENDING",
    eightyGStatus: "PENDING"
  },

  {
    id: "seed-csr-verified",
    name: "Verified CSR Implementation Partner",

    registrationStatus: "VERIFIED",
    isActive: true,

    eligiblePurposes: [
      "EDUCATION",
      "HEALTHCARE",
      "BIO_DIVERSITY"
    ],

    csr1Status: "VERIFIED",
    twelveABStatus: "VERIFIED",
    eightyGStatus: "VERIFIED"
  },

  {
    id: "seed-csr-incomplete",
    name: "Incomplete CSR Partner",

    registrationStatus: "VERIFIED",
    isActive: true,

    eligiblePurposes: [
      "EDUCATION",
      "HEALTHCARE"
    ],

    csr1Status: "VERIFIED",
    twelveABStatus: "VERIFIED",
    eightyGStatus: "PENDING"
  }
];

// ---------------------------------------
// SEED DATABASE
// ---------------------------------------

async function main() {

  console.log("Starting database seeding...");

  // Insert or update funding sources
  for (const source of fundingSources) {

    await prisma.fundingSource.upsert({
      where: {
        id: source.id
      },

      create: source,

      update: {
        name: source.name,
        sourceType: source.sourceType,
        allowedPurposes: source.allowedPurposes,
        currency: source.currency,
        isActive: source.isActive
      }
    });

    console.log(`Funding source added: ${source.name}`);
  }

  // Insert or update partners
  for (const partner of partners) {

    await prisma.partner.upsert({
      where: {
        id: partner.id
      },

      create: partner,

      update: {
        name: partner.name,
        registrationStatus: partner.registrationStatus,
        isActive: partner.isActive,
        eligiblePurposes: partner.eligiblePurposes,
        csr1Status: partner.csr1Status,
        twelveABStatus: partner.twelveABStatus,
        eightyGStatus: partner.eightyGStatus
      }
    });

    console.log(`Partner added: ${partner.name}`);
  }

  console.log("Database seeding completed successfully!");
}

main()
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
