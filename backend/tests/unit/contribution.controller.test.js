jest.mock("../../src/services/contribution.service", () => ({
  createContribution: jest.fn(),
  updateContribution: jest.fn(),
}));
jest.mock("../../src/services/fundingSource.service", () => ({
  createFundingSourceFromAllocation: jest.fn(),
}));

const contributionService = require("../../src/services/contribution.service");
const fundingSourceService = require("../../src/services/fundingSource.service");
const {
  createContribution,
  updateContribution,
  createFundingSourceFromAllocation,
} = require("../../src/controllers/contribution.controller");

function response() {
  return {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  };
}

describe("contribution creation HTTP errors", () => {
  beforeEach(() => jest.clearAllMocks());

  test("returns 409 for a duplicate reference code", async () => {
    contributionService.createContribution.mockRejectedValue(Object.assign(
      new Error("A contribution with this reference code already exists"),
      { statusCode: 409, code: "DUPLICATE_CONTRIBUTION_REFERENCE" }
    ));
    const res = response();

    await createContribution({ body: {} }, res);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      success: false,
      code: "DUPLICATE_CONTRIBUTION_REFERENCE",
    }));
  });

  test("returns 400 for invalid contribution or allocation input", async () => {
    contributionService.createContribution.mockRejectedValue(Object.assign(
      new Error("Allocation total must exactly match the contribution amount"),
      { statusCode: 400, code: "INVALID_CONTRIBUTION" }
    ));
    const res = response();

    await createContribution({ body: {} }, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: false }));
  });

  test("does not forward a client supplied simulation marker to the ordinary service path", async () => {
    contributionService.createContribution.mockResolvedValue({ id: "contribution-1", isSimulated: false });
    const req = {
      body: {
        referenceCode: "FICTIONAL-HTTP-001",
        source: "DOMESTIC_INDIVIDUAL",
        purpose: "GENERAL",
        totalAmount: "10.00",
        isSimulated: true,
        allocations: [],
      },
    };
    const res = response();

    await createContribution(req, res);

    expect(contributionService.createContribution).toHaveBeenCalledWith({
      referenceCode: "FICTIONAL-HTTP-001",
      source: "DOMESTIC_INDIVIDUAL",
      purpose: "GENERAL",
      totalAmount: "10.00",
      allocations: [],
    });
    expect(res.status).toHaveBeenCalledWith(201);
  });
});

describe("contribution update HTTP errors", () => {
  beforeEach(() => jest.clearAllMocks());

  test.each([
    [400, "INVALID_CONTRIBUTION", "Allocation total must exactly match the contribution amount"],
    [404, "CONTRIBUTION_NOT_FOUND", "Contribution not found"],
    [409, "DUPLICATE_CONTRIBUTION_REFERENCE", "A contribution with this reference code already exists"],
  ])("returns HTTP %i for service validation/not-found/conflict errors", async (statusCode, code, message) => {
    contributionService.updateContribution.mockRejectedValue(Object.assign(new Error(message), { statusCode, code }));
    const res = response();

    await updateContribution({ params: { id: "contribution-1" }, body: {} }, res);

    expect(res.status).toHaveBeenCalledWith(statusCode);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: false, code, message }));
  });

  test("maps a reference-code Prisma P2002 to HTTP 409", async () => {
    contributionService.updateContribution.mockRejectedValue(Object.assign(new Error("Unique constraint failed"), {
      code: "P2002",
      meta: { target: ["reference_code"] },
    }));
    const res = response();

    await updateContribution({ params: { id: "contribution-1" }, body: {} }, res);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      code: "DUPLICATE_CONTRIBUTION_REFERENCE",
    }));
  });
});

describe("allocation funding source HTTP creation", () => {
  beforeEach(() => jest.clearAllMocks());

  test("uses only the route allocation ID and authenticated user ID", async () => {
    fundingSourceService.createFundingSourceFromAllocation.mockResolvedValue({
      id: "funding-source-1",
      isSimulated: true,
    });
    const res = response();

    await createFundingSourceFromAllocation({
      params: { allocationId: "allocation-1" },
      user: { id: "authenticated-admin-1" },
      body: { userId: "attacker-user", organisationId: "attacker-org", isSimulated: false },
    }, res);

    expect(fundingSourceService.createFundingSourceFromAllocation).toHaveBeenCalledWith({
      allocationId: "allocation-1",
      userId: "authenticated-admin-1",
    });
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      success: true,
      data: { id: "funding-source-1", isSimulated: true },
    }));
  });

  test.each([
    [400, "INVALID_FUNDING_SOURCE"],
    [403, "FUNDING_SOURCE_FORBIDDEN"],
    [404, "ALLOCATION_NOT_FOUND"],
    [409, "ALLOCATION_ALREADY_FUNDED"],
  ])("returns service status %i for funding source error", async (statusCode, code) => {
    fundingSourceService.createFundingSourceFromAllocation.mockRejectedValue(
      Object.assign(new Error("Funding source request rejected"), { statusCode, code })
    );
    const res = response();

    await createFundingSourceFromAllocation({ params: { allocationId: "allocation-1" }, user: { id: "admin-1" } }, res);

    expect(res.status).toHaveBeenCalledWith(statusCode);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: false, code }));
  });
});
