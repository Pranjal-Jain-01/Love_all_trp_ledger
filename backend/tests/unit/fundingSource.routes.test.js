jest.mock("../../src/middleware/auth.middleware", () => ({
  authenticate: (req, res, next) => {
    const role = req.get("x-test-role");
    if (!role) return res.status(401).json({ success: false, message: "Authentication required" });
    req.user = { id: "authenticated-user", role: "USER", organisationRole: role };
    return next();
  },
}));

jest.mock("../../src/controllers/contribution.controller", () => ({
  listContributions: jest.fn((_req, res) => res.json({ success: true })),
  getContributionById: jest.fn((_req, res) => res.json({ success: true })),
  createContribution: jest.fn((_req, res) => res.json({ success: true })),
  updateContribution: jest.fn((_req, res) => res.json({ success: true })),
  deleteContribution: jest.fn((_req, res) => res.json({ success: true })),
  listFundPools: jest.fn((_req, res) => res.json({ success: true })),
  createFundPool: jest.fn((_req, res) => res.json({ success: true })),
  updateFundPool: jest.fn((_req, res) => res.json({ success: true })),
  deleteFundPool: jest.fn((_req, res) => res.json({ success: true })),
  getFundPoolAllocations: jest.fn((_req, res) => res.json({ success: true })),
  createFundingSourceFromAllocation: jest.fn((_req, res) => res.status(201).json({ success: true })),
}));

const express = require("express");
const request = require("supertest");
const contributionController = require("../../src/controllers/contribution.controller");
const contributionRoutes = require("../../src/routes/contribution.routes");

const app = express();
app.use(express.json());
app.use("/api/contributions", contributionRoutes);

describe("allocation funding source route authorization", () => {
  beforeEach(() => jest.clearAllMocks());

  test("requires authentication", async () => {
    const response = await request(app).post("/api/contributions/allocations/allocation-id/funding-source");
    expect(response.status).toBe(401);
    expect(contributionController.createFundingSourceFromAllocation).not.toHaveBeenCalled();
  });

  test("requires the organisation admin role", async () => {
    const response = await request(app)
      .post("/api/contributions/allocations/allocation-id/funding-source")
      .set("x-test-role", "FIELD_WORKER");
    expect(response.status).toBe(403);
    expect(contributionController.createFundingSourceFromAllocation).not.toHaveBeenCalled();
  });

  test("allows an authenticated organisation admin through to the controller", async () => {
    const response = await request(app)
      .post("/api/contributions/allocations/allocation-id/funding-source")
      .set("x-test-role", "ORG_ADMIN");
    expect(response.status).toBe(201);
    expect(contributionController.createFundingSourceFromAllocation).toHaveBeenCalledTimes(1);
  });
});
