jest.mock("../../src/services/contribution.service", () => ({
  createContribution: jest.fn(),
  updateContribution: jest.fn(),
}));

const contributionService = require("../../src/services/contribution.service");
const {
  createContribution,
  updateContribution,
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
