jest.mock("../../src/services/contribution.service", () => ({
  createContribution: jest.fn(),
}));

const contributionService = require("../../src/services/contribution.service");
const { createContribution } = require("../../src/controllers/contribution.controller");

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
});
