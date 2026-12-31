jest.mock("../../src/database/prisma", () => ({ $transaction: jest.fn() }));

const prisma = require("../../src/database/prisma");
const { createFundingSourceFromAllocation } = require("../../src/services/fundingSource.service");

const USER_ID = "10000000-0000-4000-8000-000000000001";
const ORGANISATION_ID = "20000000-0000-4000-8000-000000000001";
const ALLOCATION_ID = "30000000-0000-4000-8000-000000000001";
const CONTRIBUTION_ID = "40000000-0000-4000-8000-000000000001";

function setup({ isSimulated = true, source = "DOMESTIC_INDIVIDUAL", amount = "4000.00" } = {}) {
  const tx = {
    user: {
      findUnique: jest.fn().mockResolvedValue({
        id: USER_ID,
        organisationId: ORGANISATION_ID,
        organisationRole: "ORG_ADMIN",
        organisationMembershipStatus: "ACTIVE",
      }),
    },
    organisationMembership: {
      findUnique: jest.fn().mockResolvedValue({ role: "ORG_ADMIN", isActive: true }),
    },
    organisation: { findUnique: jest.fn().mockResolvedValue({ id: ORGANISATION_ID, status: "ACTIVE" }) },
    contributionAllocation: {
      findUnique: jest.fn().mockResolvedValue({
        id: ALLOCATION_ID,
        contributionId: CONTRIBUTION_ID,
        amount,
        contribution: {
          id: CONTRIBUTION_ID,
          referenceCode: "FICTIONAL-FUNDING-SOURCE-001",
          source,
          totalAmount: "10000.00",
          currency: "INR",
          isSimulated,
        },
        fundPool: { name: "FOOD" },
      }),
      aggregate: jest.fn().mockResolvedValue({ _sum: { amount: "10000.00" } }),
    },
    fundingSource: {
      findUnique: jest.fn().mockResolvedValue(null),
      create: jest.fn().mockImplementation(async ({ data }) => ({ id: "funding-source-1", ...data })),
    },
  };
  prisma.$transaction.mockImplementation((callback) => callback(tx));
  return tx;
}

beforeEach(() => jest.clearAllMocks());

describe("createFundingSourceFromAllocation", () => {
  test("creates an organisation-scoped simulated source from a reconciled allocation", async () => {
    const tx = setup();

    const source = await createFundingSourceFromAllocation({ allocationId: ALLOCATION_ID, userId: USER_ID });

    expect(source).toMatchObject({
      sourceType: "DOMESTIC_DONATION",
      allowedPurposes: ["FOOD"],
      availableBalance: "4000.00",
      currency: "INR",
      isSimulated: true,
      organisationId: ORGANISATION_ID,
      originAllocationId: ALLOCATION_ID,
    });
    expect(tx.organisationMembership.findUnique).toHaveBeenCalledWith({
      where: { userId_organisationId: { userId: USER_ID, organisationId: ORGANISATION_ID } },
      select: { role: true, isActive: true },
    });
  });

  test("normalizes DOMESTIC_DONATION and keeps an ordinary contribution non-simulated", async () => {
    setup({ isSimulated: false, source: "DOMESTIC_DONATION" });

    const source = await createFundingSourceFromAllocation({ allocationId: ALLOCATION_ID, userId: USER_ID });

    expect(source.sourceType).toBe("DOMESTIC_DONATION");
    expect(source.isSimulated).toBe(false);
  });

  test.each([
    [{ role: "FIELD_WORKER", isActive: true }],
    [{ role: "ORG_ADMIN", isActive: false }],
    [null],
  ])("rejects missing or inactive organisation administrator membership", async (membership) => {
    const tx = setup();
    tx.organisationMembership.findUnique.mockResolvedValue(membership);

    await expect(createFundingSourceFromAllocation({ allocationId: ALLOCATION_ID, userId: USER_ID }))
      .rejects.toMatchObject({ statusCode: 403, code: "FUNDING_SOURCE_FORBIDDEN" });
    expect(tx.fundingSource.create).not.toHaveBeenCalled();
  });

  test("rejects a zero-value allocation without creating a source", async () => {
    const tx = setup({ amount: "0.00" });

    await expect(createFundingSourceFromAllocation({ allocationId: ALLOCATION_ID, userId: USER_ID }))
      .rejects.toMatchObject({ statusCode: 400 });
    expect(tx.fundingSource.create).not.toHaveBeenCalled();
  });
});
