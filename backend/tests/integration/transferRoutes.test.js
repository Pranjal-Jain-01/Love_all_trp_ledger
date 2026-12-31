// Mock the transfer service before importing the route
jest.mock("../../src/services/transfer.service.js", () => ({
  validateAndReleaseTransfer: jest.fn()
}));
jest.mock("../../src/database/prisma.js", () => ({
  user: { findUnique: jest.fn() }
}));

const express = require("express");
const request = require("supertest");
const jwt = require("jsonwebtoken");
const prisma = require("../../src/database/prisma.js");

const {
  validateAndReleaseTransfer
} = require("../../src/services/transfer.service.js");

const transferRoutes = require("../../src/routes/transfer.routes.js");

const testJwtSecret = "task5-transfer-route-test-secret";
process.env.JWT_SECRET = testJwtSecret;

const app = express();

app.use(express.json());
app.use("/api/transfers", transferRoutes);

const validPayload = {
  sourceId: "FUND-1",
  partnerId: "PARTNER-1",
  purpose: "EDUCATION",
  amount: 2500
};
const validActor = {
  userId: "test-org_admin",
  organisationId: "10000000-0000-4000-8000-000000000001",
};

beforeEach(() => {
  jest.clearAllMocks();
  prisma.user.findUnique.mockImplementation(async ({ where }) => ({
    id: where.id,
    role: "ORG_ADMIN",
    organisationMembershipStatus: "ACTIVE"
  }));
});

function authenticatedRequest(role = "ORG_ADMIN") {
  const token = jwt.sign({ id: `test-${role.toLowerCase()}` }, testJwtSecret);
  prisma.user.findUnique.mockResolvedValue({
    id: `test-${role.toLowerCase()}`,
    role: "USER",
    organisationRole: role,
    organisationId: role === "ORG_ADMIN" ? validActor.organisationId : null,
    organisationMembershipStatus: role === "ORG_ADMIN" ? "ACTIVE" : "NOT_LINKED",
  });
  return request(app)
    .post("/api/transfers/create-transfer")
    .set("Authorization", `Bearer ${token}`);
}

describe("Transfer API Integration Tests", () => {

  test("rejects unauthenticated transfer requests", async () => {
    const response = await request(app)
      .post("/api/transfers/create-transfer")
      .send(validPayload);

    expect(response.status).toBe(401);
    expect(response.body.message).toBe("Authentication required");
    expect(prisma.user.findUnique).not.toHaveBeenCalled();
    expect(validateAndReleaseTransfer).not.toHaveBeenCalled();
  });

  test("rejects authenticated users without transfer permission", async () => {
    const response = await authenticatedRequest("FIELD_WORKER").send(validPayload);

    expect(response.status).toBe(403);
    expect(response.body.message).toBe("You are not authorized");
    expect(validateAndReleaseTransfer).not.toHaveBeenCalled();
  });

  test.each([
    ["without organisation membership", { organisationId: null, organisationMembershipStatus: "NOT_LINKED" }],
    ["with pending membership", { organisationId: validActor.organisationId, organisationMembershipStatus: "PENDING" }],
    ["with inactive membership", { organisationId: validActor.organisationId, organisationMembershipStatus: "INACTIVE" }],
  ])("rejects an ORG_ADMIN %s", async (_label, overrides) => {
    const token = jwt.sign({ id: "test-scoped-admin" }, testJwtSecret);
    prisma.user.findUnique.mockResolvedValue({
      id: "test-scoped-admin",
      role: "USER",
      organisationRole: "ORG_ADMIN",
      ...overrides,
    });

    const response = await request(app)
      .post("/api/transfers/create-transfer")
      .set("Authorization", `Bearer ${token}`)
      .send(validPayload);

    expect(response.status).toBe(403);
    expect(validateAndReleaseTransfer).not.toHaveBeenCalled();
  });

  test("should create and release a valid transfer", async () => {
    validateAndReleaseTransfer.mockResolvedValue({
      accepted: true,
      status: "RELEASED",
      transfer: {
        id: "TRANSFER-1",
        sourceId: "FUND-1",
        partnerId: "PARTNER-1",
        purpose: "EDUCATION",
        amount: "2500",
        status: "RELEASED"
      },
      errors: []
    });

    const response = await authenticatedRequest().send({
      ...validPayload,
      isSimulated: true,
      isOnwardTransfer: false,
      organisationId: "attacker-controlled-org",
    });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.status).toBe("RELEASED");

    expect(response.body.transfer.id).toBe("TRANSFER-1");

    expect(validateAndReleaseTransfer).toHaveBeenCalledWith(
      validPayload,
      validActor
    );
  });

  test("should reject a transfer that fails compliance validation", async () => {
    validateAndReleaseTransfer.mockResolvedValue({
      accepted: false,
      status: "REJECTED",
      transfer: null,
      errors: ["Funding source is inactive"]
    });

    const response = await authenticatedRequest().send(validPayload);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(false);
    expect(response.body.status).toBe("REJECTED");

    expect(response.body.errors).toContain(
      "Funding source is inactive"
    );
  });

  test("should return 400 when required IDs are missing", async () => {
    validateAndReleaseTransfer.mockRejectedValueOnce(
      new Error("Source ID and Partner ID are required")
    );

    const response = await authenticatedRequest().send({
        purpose: "EDUCATION",
        amount: 2500
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.status).toBe("REJECTED");
  });

  test("should return 400 for an invalid funding purpose", async () => {
    validateAndReleaseTransfer.mockRejectedValueOnce(
      new Error("Invalid funding purpose")
    );

    const response = await authenticatedRequest().send({
        ...validPayload,
        purpose: "INVALID"
      });

    expect(response.status).toBe(400);
  });

  test("should return 400 for an invalid amount", async () => {
    validateAndReleaseTransfer.mockRejectedValueOnce(
      new Error("Transfer amount must be positive and have at most 2 decimal places")
    );

    const response = await authenticatedRequest().send({
        ...validPayload,
        amount: -100
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  test("should return 500 when an unexpected error occurs", async () => {
  const consoleSpy = jest
    .spyOn(console, "error")
    .mockImplementation(() => {});

  try {
    validateAndReleaseTransfer.mockRejectedValueOnce(
      new Error("Database connection failed")
    );

    const response = await authenticatedRequest().send(validPayload);

    expect(response.status).toBe(500);
    expect(response.body.success).toBe(false);

    expect(consoleSpy).toHaveBeenCalled();
  } finally {
    consoleSpy.mockRestore();
  }
});

});
