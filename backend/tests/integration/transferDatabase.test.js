const { resolveTask5DisposableDatabaseUrl } = require("../helpers/task5DisposableDatabase");
const task5DatabaseUrl = resolveTask5DisposableDatabaseUrl();

if (!task5DatabaseUrl) {
  test.skip("requires an explicitly configured local loveall_task5_test PostgreSQL database", () => {});
} else {
  // Set this before loading Prisma so the suite cannot inherit the normal app target.
  process.env.DATABASE_URL = task5DatabaseUrl;
  jest.doMock("../../src/middleware/auth.middleware", () => ({
    authenticate: (req, _res, next) => {
      req.user = { id: "task5-disposable-test-admin", role: "ORG_ADMIN" };
      next();
    },
  }));

  const { randomUUID } = require("crypto");
  const request = require("supertest");
  const app = require("../../src/app.js");
  const prisma = require("../../src/database/prisma.js");

  jest.setTimeout(30000);

const testId = randomUUID();

const sourceIds = {
  domestic: `test-domestic-${testId}`,
  csr: `test-csr-${testId}`,
  foreign: `test-foreign-${testId}`
};

const partnerIds = {
  education: `test-education-${testId}`,
  csr: `test-csr-partner-${testId}`,
  incompleteCsr: `test-incomplete-csr-${testId}`,
  unverified: `test-unverified-${testId}`
};

// ---------------------------------------
// CREATE TEMPORARY DATABASE RECORDS
// ---------------------------------------

beforeAll(async () => {

  await prisma.fundingSource.createMany({
    data: [
      {
        id: sourceIds.domestic,
        name: "Test Domestic Fund",
        sourceType: "DOMESTIC_DONATION",
        allowedPurposes: ["EDUCATION"],
        availableBalance: "10000.00",
        currency: "INR",
        isActive: true
      },
      {
        id: sourceIds.csr,
        name: "Test CSR Fund",
        sourceType: "CORPORATE_CSR",
        allowedPurposes: ["EDUCATION"],
        availableBalance: "10000.00",
        currency: "INR",
        isActive: true
      },
      {
        id: sourceIds.foreign,
        name: "Test Foreign Fund",
        sourceType: "FOREIGN_CONTRIBUTION",
        allowedPurposes: ["EDUCATION"],
        availableBalance: "10000.00",
        currency: "INR",
        isActive: true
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
        eligiblePurposes: ["EDUCATION"]
      },
      {
        id: partnerIds.csr,
        name: "Test Verified CSR Partner",
        registrationStatus: "VERIFIED",
        isActive: true,
        eligiblePurposes: ["EDUCATION"],
        csr1Status: "VERIFIED",
        twelveABStatus: "VERIFIED",
        eightyGStatus: "VERIFIED"
      },
      {
        id: partnerIds.incompleteCsr,
        name: "Test Incomplete CSR Partner",
        registrationStatus: "VERIFIED",
        isActive: true,
        eligiblePurposes: ["EDUCATION"],
        csr1Status: "VERIFIED",
        twelveABStatus: "VERIFIED",
        eightyGStatus: "PENDING"
      },
            {
        id: partnerIds.unverified,
        name: "Test Partner Missing Registration",
        isActive: true,
        eligiblePurposes: ["EDUCATION"]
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

    const source = await prisma.fundingSource.findUnique({
      where: { id: sourceIds.domestic }
    });

    expect(source.availableBalance.toNumber()).toBe(9000);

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

});

}
