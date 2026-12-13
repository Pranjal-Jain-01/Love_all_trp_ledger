// Mock the transfer service before importing the route
jest.mock("../../src/services/transfer.service.js", () => ({
  validateAndReleaseTransfer: jest.fn()
}));

const express = require("express");
const request = require("supertest");

const {
  validateAndReleaseTransfer
} = require("../../src/services/transfer.service.js");

const transferRoutes = require("../../src/routes/transfer.routes.js");

const app = express();

app.use(express.json());
app.use("/api/transfers", transferRoutes);

const validPayload = {
  sourceId: "FUND-1",
  partnerId: "PARTNER-1",
  purpose: "EDUCATION",
  amount: 2500
};

beforeEach(() => {
  jest.clearAllMocks();
});

describe("Transfer API Integration Tests", () => {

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

    const response = await request(app)
      .post("/api/transfers/create-transfer")
      .send(validPayload);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.status).toBe("RELEASED");

    expect(response.body.transfer.id).toBe("TRANSFER-1");

    expect(validateAndReleaseTransfer).toHaveBeenCalledWith(
      validPayload
    );
  });

  test("should reject a transfer that fails compliance validation", async () => {
    validateAndReleaseTransfer.mockResolvedValue({
      accepted: false,
      status: "REJECTED",
      transfer: null,
      errors: ["Funding source is inactive"]
    });

    const response = await request(app)
      .post("/api/transfers/create-transfer")
      .send(validPayload);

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

    const response = await request(app)
      .post("/api/transfers/create-transfer")
      .send({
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

    const response = await request(app)
      .post("/api/transfers/create-transfer")
      .send({
        ...validPayload,
        purpose: "INVALID"
      });

    expect(response.status).toBe(400);
  });

  test("should return 400 for an invalid amount", async () => {
    validateAndReleaseTransfer.mockRejectedValueOnce(
      new Error("Transfer amount must be positive and have at most 2 decimal places")
    );

    const response = await request(app)
      .post("/api/transfers/create-transfer")
      .send({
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

    const response = await request(app)
      .post("/api/transfers/create-transfer")
      .send(validPayload);

    expect(response.status).toBe(500);
    expect(response.body.success).toBe(false);

    expect(consoleSpy).toHaveBeenCalled();
  } finally {
    consoleSpy.mockRestore();
  }
});

});