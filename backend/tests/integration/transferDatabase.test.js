const { resolveTask5DisposableDatabaseUrl } = require("../helpers/task5DisposableDatabase");
const task5DatabaseUrl = resolveTask5DisposableDatabaseUrl();

if (!task5DatabaseUrl) {
  test.skip("requires an explicitly configured local loveall_task5_test PostgreSQL database", () => {});
} else {
  // Set this before loading Prisma so the suite cannot inherit the normal app target.
  process.env.DATABASE_URL = task5DatabaseUrl;
  const { randomUUID } = require("crypto");
  const testId = randomUUID();
  const organisationIds = {
    owner: randomUUID(),
    other: randomUUID(),
  };
  const adminId = randomUUID();
  jest.doMock("../../src/middleware/auth.middleware", () => ({
    authenticate: (req, _res, next) => {
      req.user = {
        id: adminId,
        role: "USER",
        organisationRole: "ORG_ADMIN",
        organisationId: organisationIds.owner,
        organisationMembershipStatus: "ACTIVE",
      };
      next();
    },
  }));

  const request = require("supertest");
  const app = require("../../src/app.js");
  const prisma = require("../../src/database/prisma.js");

  jest.setTimeout(30000);

const sourceIds = {
  domestic: `test-domestic-${testId}`,
  csr: `test-csr-${testId}`,
  foreign: `test-foreign-${testId}`,
  otherOrganisation: `test-other-org-${testId}`,
  concurrent: `test-concurrent-${testId}`,
};

const partnerIds = {
  education: `test-education-${testId}`,
  csr: `test-csr-partner-${testId}`,
  incompleteCsr: `test-incomplete-csr-${testId}`,
  unverified: `test-unverified-${testId}`,
  otherOrganisation: `test-other-org-partner-${testId}`,
};

// ---------------------------------------
// CREATE TEMPORARY DATABASE RECORDS
// ---------------------------------------

beforeAll(async () => {

  await prisma.organisation.createMany({
    data: [
      {
        id: organisationIds.owner,
        legalName: "Fictional Task 2 Test Organisation One",
        organisationType: "NONPROFIT",
        legalForm: "TRUST",
        registrationNumber: `TEST-ORG-ONE-${testId}`,
        officialEmail: `org-one-${testId}@example.test`,
        status: "ACTIVE",
      },
      {
        id: organisationIds.other,
        legalName: "Fictional Task 2 Test Organisation Two",
        organisationType: "NONPROFIT",
        legalForm: "TRUST",
        registrationNumber: `TEST-ORG-TWO-${testId}`,
        officialEmail: `org-two-${testId}@example.test`,
        status: "ACTIVE",
      },
    ],
  });

  await prisma.user.create({
    data: {
      id: adminId,
      username: `task2-admin-${testId}`,
      email: `task2-admin-${testId}@example.test`,
      passwordHash: "fictional-test-hash",
      role: "USER",
      organisationId: organisationIds.owner,
      organisationRole: "ORG_ADMIN",
      organisationMembershipStatus: "ACTIVE",
    },
  });
  await prisma.organisationMembership.create({
    data: {
      userId: adminId,
      organisationId: organisationIds.owner,
      role: "ORG_ADMIN",
      isActive: true,
    },
  });

  await prisma.fundingSource.createMany({
    data: [
      {
        id: sourceIds.domestic,
        name: "Test Domestic Fund",
        sourceType: "DOMESTIC_DONATION",
        allowedPurposes: ["EDUCATION"],
        availableBalance: "10000.00",
        currency: "INR",
        isActive: true,
        organisationId: organisationIds.owner,
      },
      {
        id: sourceIds.csr,
        name: "Test CSR Fund",
        sourceType: "CORPORATE_CSR",
        allowedPurposes: ["EDUCATION"],
        availableBalance: "10000.00",
        currency: "INR",
        isActive: true,
        organisationId: organisationIds.owner,
      },
      {
        id: sourceIds.foreign,
        name: "Test Foreign Fund",
        sourceType: "FOREIGN_CONTRIBUTION",
        allowedPurposes: ["EDUCATION"],
        availableBalance: "10000.00",
        currency: "INR",
        isActive: true,
        organisationId: organisationIds.owner,
      },
      {
        id: sourceIds.otherOrganisation,
        name: "Fictional Other Organisation Fund",
        sourceType: "DOMESTIC_DONATION",
        allowedPurposes: ["EDUCATION"],
        availableBalance: "10000.00",
        currency: "INR",
        isActive: true,
        organisationId: organisationIds.other,
      },
      {
        id: sourceIds.concurrent,
        name: "Fictional Limited Balance Fund",
        sourceType: "DOMESTIC_DONATION",
        allowedPurposes: ["EDUCATION"],
        availableBalance: "1000.00",
        currency: "INR",
        isActive: true,
        organisationId: organisationIds.owner,
      }
    ]
  });

  await prisma.partner.createMany({
    data: [
      {
        id: partnerIds.education,
        name: "Test Education Partner",
        registrationStatus: "VERIFIED",
        isActive: true,
        eligiblePurposes: ["EDUCATION"],
        // Null denotes the shared verified partner directory used by existing seed data.
        organisationId: null,
      },
      {
        id: partnerIds.csr,
        name: "Test Verified CSR Partner",
        registrationStatus: "VERIFIED",
        isActive: true,
        eligiblePurposes: ["EDUCATION"],
        csr1Status: "VERIFIED",
        twelveABStatus: "VERIFIED",
        eightyGStatus: "VERIFIED",
        organisationId: organisationIds.owner,
      },
      {
        id: partnerIds.incompleteCsr,
        name: "Test Incomplete CSR Partner",
        registrationStatus: "VERIFIED",
        isActive: true,
        eligiblePurposes: ["EDUCATION"],
        csr1Status: "VERIFIED",
        twelveABStatus: "VERIFIED",
        eightyGStatus: "PENDING",
        organisationId: organisationIds.owner,
      },
      {
        id: partnerIds.unverified,
        name: "Test Partner Missing Registration",
        isActive: true,
        eligiblePurposes: ["EDUCATION"],
        organisationId: organisationIds.owner,
      },
      {
        id: partnerIds.otherOrganisation,
        name: "Fictional Partner Owned by Another Organisation",
        registrationStatus: "VERIFIED",
        isActive: true,
        eligiblePurposes: ["EDUCATION"],
        organisationId: organisationIds.other,
      }

    ]
  });

});

// ---------------------------------------
// CLEAN UP TEMPORARY RECORDS
// ---------------------------------------

afterAll(async () => {
  try {
    await prisma.transfer.deleteMany({
      where: {
        sourceId: {
          in: Object.values(sourceIds)
        }
      }
    });

    await prisma.fundingSource.deleteMany({
      where: {
        id: {
          in: Object.values(sourceIds)
        }
      }
    });

    await prisma.partner.deleteMany({
      where: {
        id: {
          in: Object.values(partnerIds)
        }
      }
    });
    await prisma.organisationMembership.deleteMany({ where: { userId: adminId } });
    await prisma.user.deleteMany({ where: { id: adminId } });
    await prisma.organisation.deleteMany({ where: { id: { in: Object.values(organisationIds) } } });
  } finally {
    await prisma.$disconnect();
  }
});

// ---------------------------------------
// HELPER FUNCTION
// ---------------------------------------

const createTransfer = (sourceId, partnerId, amount) => {
  return request(app)
    .post("/api/transfers/create-transfer")
    .send({
      sourceId,
      partnerId,
      purpose: "EDUCATION",
      amount
    });
};

// ---------------------------------------
// DATABASE INTEGRATION TESTS
// ---------------------------------------

describe("Real Database Transfer Tests", () => {

  test("rejects an admin attempting to use another organisation's funding source", async () => {
    const before = await prisma.fundingSource.findUnique({ where: { id: sourceIds.otherOrganisation } });

    const response = await createTransfer(sourceIds.otherOrganisation, partnerIds.education, "500.00");

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(false);
    expect(response.body.errors).toContain("Funding source not found or not accessible");
    const after = await prisma.fundingSource.findUnique({ where: { id: sourceIds.otherOrganisation } });
    expect(after.availableBalance.toString()).toBe(before.availableBalance.toString());
    expect(await prisma.transfer.count({ where: { sourceId: sourceIds.otherOrganisation } })).toBe(0);
  });

  test("rejects a partner record owned by another organisation", async () => {
    const response = await createTransfer(sourceIds.domestic, partnerIds.otherOrganisation, "500.00");

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(false);
    expect(response.body.errors).toContain("Destination partner not found or not accessible");
    expect(await prisma.transfer.count({ where: { partnerId: partnerIds.otherOrganisation } })).toBe(0);
  });

  test("should reject partner with missing registration information", async () => {

  const sourceBefore = await prisma.fundingSource.findUnique({
    where: { id: sourceIds.domestic }
  });

  const response = await createTransfer(
    sourceIds.domestic,
    partnerIds.unverified,
    "500.00"
  );

  expect(response.status).toBe(200);
  expect(response.body.success).toBe(false);
  expect(response.body.status).toBe("REJECTED");

  expect(response.body.errors).toContain(
    "Partner registration is not verified"
  );

  const sourceAfter = await prisma.fundingSource.findUnique({
    where: { id: sourceIds.domestic }
  });

  // Balance must remain unchanged.
  expect(sourceAfter.availableBalance.toString()).toBe(
    sourceBefore.availableBalance.toString()
  );

  // Confirm the rejected transfer is saved in the database.
  const savedTransfer = await prisma.transfer.findFirst({
    where: {
      sourceId: sourceIds.domestic,
      partnerId: partnerIds.unverified
    },
    orderBy: {
      createdAt: "desc"
    }
  });

  expect(savedTransfer.status).toBe("REJECTED");
  expect(savedTransfer.releasedAt).toBeNull();
});

  test("should release a valid domestic transfer", async () => {

    const response = await createTransfer(
      sourceIds.domestic,
      partnerIds.education,
      "1000.00"
    );

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.status).toBe("RELEASED");
    expect(response.body.transfer.status).toBe("RELEASED");

    const source = await prisma.fundingSource.findUnique({
      where: { id: sourceIds.domestic }
    });

    expect(source.availableBalance.toNumber()).toBe(9000);
    const schedule = await prisma.disbursementSchedule.findFirst({
      where: { transferId: response.body.transfer.id },
    });
    expect(schedule).toMatchObject({ status: "PROCESSED", isSimulated: false });
    expect(schedule.processedAt).toBeInstanceOf(Date);

  });

  test("should release a CSR transfer with valid registrations", async () => {

    const response = await createTransfer(
      sourceIds.csr,
      partnerIds.csr,
      "500.00"
    );

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.status).toBe("RELEASED");

    const source = await prisma.fundingSource.findUnique({
      where: { id: sourceIds.csr }
    });

    expect(source.availableBalance.toNumber()).toBe(9500);

  });

  test("should reject CSR transfer when 80G is pending", async () => {

    const response = await createTransfer(
      sourceIds.csr,
      partnerIds.incompleteCsr,
      "500.00"
    );

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(false);
    expect(response.body.status).toBe("REJECTED");

    expect(response.body.errors).toContain(
      "80G verification failed"
    );

    const source = await prisma.fundingSource.findUnique({
      where: { id: sourceIds.csr }
    });

    expect(source.availableBalance.toNumber()).toBe(9500);

  });

  test("should reject foreign contribution onward transfers", async () => {

    const response = await createTransfer(
      sourceIds.foreign,
      partnerIds.education,
      "500.00"
    );

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(false);
    expect(response.body.status).toBe("REJECTED");

    expect(response.body.errors).toContain(
      "Foreign-contribution onward transfers are prohibited"
    );

    const source = await prisma.fundingSource.findUnique({
      where: { id: sourceIds.foreign }
    });

    expect(source.availableBalance.toNumber()).toBe(10000);

  });

  test("should reject transfers with insufficient balance", async () => {

    const response = await createTransfer(
      sourceIds.domestic,
      partnerIds.education,
      "20000.00"
    );

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(false);
    expect(response.body.status).toBe("REJECTED");

    expect(response.body.errors).toContain(
      "Insufficient funding source balance"
    );

    const source = await prisma.fundingSource.findUnique({
      where: { id: sourceIds.domestic }
    });

    expect(source.availableBalance.toNumber()).toBe(9000);

  });

  test("serializes concurrent releases so a limited balance cannot be overspent", async () => {
    const responses = await Promise.all([
      createTransfer(sourceIds.concurrent, partnerIds.education, "700.00"),
      createTransfer(sourceIds.concurrent, partnerIds.education, "700.00"),
    ]);
    const source = await prisma.fundingSource.findUnique({ where: { id: sourceIds.concurrent } });
    const transfers = await prisma.transfer.findMany({ where: { sourceId: sourceIds.concurrent } });

    expect(responses.every((response) => response.status === 200)).toBe(true);
    expect(responses.filter((response) => response.body.success)).toHaveLength(1);
    expect(responses.filter((response) => !response.body.success)).toHaveLength(1);
    expect(source.availableBalance.toNumber()).toBe(300);
    expect(transfers).toHaveLength(2);
    expect(transfers.filter((transfer) => transfer.status === "RELEASED")).toHaveLength(1);
    expect(transfers.filter((transfer) => transfer.status === "REJECTED")).toHaveLength(1);
    expect(transfers.every((transfer) => transfer.isSimulated === false)).toBe(true);
    expect(transfers.find((transfer) => transfer.status === "REJECTED").rejectionReason).toContain("Insufficient");
  });

});

}
