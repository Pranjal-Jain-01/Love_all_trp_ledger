jest.mock("../../src/database/prisma", () => ({
  $queryRaw: jest.fn(),
}));

const prisma = require("../../src/database/prisma");
const {
  createPoolExpenseService,
  normalizeExpenseInput,
  PoolExpenseError,
} = require("../../src/services/poolExpense.service");

const ORGANISATION_ID = "d9428888-122b-4a3a-b4a9-9c0a9e1cf673";
const POOL_ID = "f2c978df-12af-47bc-8df0-ec64c50f1988";
const USER_ID = "a88c12ca-ea55-4ea6-aeb0-529eb4bb4d2b";

describe("pool expense input validation", () => {
  const validInput = {
    fundPoolId: POOL_ID,
    amount: "1250.50",
    currency: "INR",
    category: "Food supplies",
    description: "Staple food purchase for the programme",
    spentAt: "2026-12-10T12:00:00.000Z",
  };

  test("normalizes valid reported expense data and defaults it to simulated", () => {
    expect(normalizeExpenseInput(validInput)).toMatchObject({
      amount: "1250.50",
      currency: "INR",
      fundPoolId: POOL_ID,
      isSimulated: true,
    });
  });

  test.each([
    [{ amount: "0" }, /Amount must be positive/],
    [{ amount: "1.001" }, /Amount must be positive/],
    [{ amount: "1e3" }, /Amount must be positive/],
    [{ fundPoolId: "not-a-uuid" }, /valid fundPoolId/],
    [{ currency: "US dollars" }, /three-letter code/],
    [{ spentAt: "not-a-date" }, /valid spentAt/],
  ])("rejects invalid expense values", (override, message) => {
    expect(() => normalizeExpenseInput({ ...validInput, ...override })).toThrow(message);
  });
});

describe("pool expense service", () => {
  let service;

  beforeEach(() => {
    jest.clearAllMocks();
    service = createPoolExpenseService(prisma);
  });

  test("requires an organisation-linked actor before recording an expense", async () => {
    await expect(
      service.createExpense(
        {
          fundPoolId: POOL_ID,
          amount: "125",
          category: "Food",
          description: "Food purchase",
          spentAt: "2026-12-10",
        },
        { id: USER_ID }
      )
    ).rejects.toMatchObject({
      name: "PoolExpenseError",
      statusCode: 403,
    });
    expect(prisma.$queryRaw).not.toHaveBeenCalled();
  });

  test("does not allow a programme from a different organisation", async () => {
    prisma.$queryRaw.mockResolvedValueOnce([]);

    await expect(
      service.createExpense(
        {
          fundPoolId: POOL_ID,
          programmeId: "f411f771-28ce-4ea6-b75d-a5db55ca5fc5",
          amount: "125",
          category: "Food",
          description: "Food purchase",
          spentAt: "2026-12-10",
        },
        { id: USER_ID, organisationId: ORGANISATION_ID }
      )
    ).rejects.toMatchObject({ statusCode: 404 });
    expect(prisma.$queryRaw).toHaveBeenCalledTimes(1);
  });

  test("creates expenses as simulated by default and labels them unverified", async () => {
    prisma.$queryRaw.mockResolvedValueOnce([
      {
        id: "expense-id",
        amount: "125.00",
        currency: "INR",
        isSimulated: true,
      },
    ]);

    const result = await service.createExpense(
      {
        fundPoolId: POOL_ID,
        amount: "125.00",
        category: "Food",
        description: "Food purchase",
        spentAt: "2026-12-10",
      },
      { id: USER_ID, organisationId: ORGANISATION_ID }
    );

    expect(result).toMatchObject({
      amount: "125.00",
      isSimulated: true,
      verificationStatus: "NOT_INDEPENDENTLY_VERIFIED",
      evidenceCount: 0,
    });
    expect(prisma.$queryRaw).toHaveBeenCalledTimes(1);
  });

  test("returns public totals without exposing descriptions and marks evidence as non-verification", async () => {
    prisma.$queryRaw
      .mockResolvedValueOnce([
        {
          id: "expense-id",
          amount: "125.00",
          currency: "INR",
          evidenceCount: 1,
        },
      ])
      .mockResolvedValueOnce([
        {
          currency: "INR",
          reportedExpenseAmount: "125.00",
          expenseCount: 1,
          expensesWithEvidence: 1,
        },
      ])
      .mockResolvedValueOnce([
        {
          currency: "INR",
          category: "Food",
          reportedExpenseAmount: "125.00",
          expenseCount: 1,
        },
      ])
      .mockResolvedValueOnce([{ total: 1 }]);

    const result = await service.getPublicTraceability();

    expect(result.data[0]).toMatchObject({
      amount: "125.00",
      evidenceCount: 1,
      verificationStatus: "NOT_INDEPENDENTLY_VERIFIED",
    });
    expect(result.data[0]).not.toHaveProperty("description");
    expect(result.summary.byCurrency[0]).toMatchObject({
      reportedExpenseAmount: "125.00",
      expensesWithoutEvidence: 0,
      independentlyVerifiedExpenseAmount: "0",
      verificationStatus: "NOT_INDEPENDENTLY_VERIFIED",
    });
    expect(result.summary.note).toMatch(/does not establish independent verification/i);
    expect(result.pagination.total).toBe(1);
  });

  test("rejects malformed public organisation filters before querying", async () => {
    await expect(
      service.getPublicTraceability({ organisationId: "not-a-uuid" })
    ).rejects.toBeInstanceOf(PoolExpenseError);
    expect(prisma.$queryRaw).not.toHaveBeenCalled();
  });
});
