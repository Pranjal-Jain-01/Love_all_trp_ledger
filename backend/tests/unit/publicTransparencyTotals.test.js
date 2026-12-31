jest.mock("../../src/database/prisma", () => ({
  contribution: { aggregate: jest.fn() },
  contributionAllocation: { findMany: jest.fn() },
  disbursementSchedule: { aggregate: jest.fn() },
}));

const prisma = require("../../src/database/prisma");
const { getPublicTransparencyTotals } = require("../../src/services/public.service");

describe("public simulated transparency totals", () => {
  beforeEach(() => jest.clearAllMocks());

  test("aggregates simulated receipts, recorded pool allocations, and processed released simulated disbursements", async () => {
    prisma.contribution.aggregate.mockResolvedValue({ _sum: { totalAmount: "1000.25" } });
    prisma.contributionAllocation.findMany.mockResolvedValue([
      { amount: "20.00", fundPool: { name: "Food Fund" } },
      { amount: "250.10", fundPool: { name: "Education Fund" } },
      { amount: "50.15", fundPool: { name: "Operations Fund" } },
      { amount: "10.00", fundPool: { name: "Bio Diversity Fund" } },
      { amount: "900.00", fundPool: { name: "Unmapped legacy pool" } },
    ]);
    prisma.disbursementSchedule.aggregate.mockResolvedValue({ _sum: { amount: "75.50" } });

    const result = await getPublicTransparencyTotals();

    expect(result).toEqual({
      simulated: true,
      currency: "INR",
      receivedAmount: "1000.25",
      allocatedAmount: "330.25",
      disbursedAmount: "75.50",
      allocations: [
        { pool: "FOOD", amount: "20.00" },
        { pool: "EDUCATION", amount: "250.10" },
        { pool: "HEALTHCARE", amount: "0.00" },
        { pool: "BIO_DIVERSITY", amount: "10.00" },
        { pool: "OPERATIONS", amount: "50.15" },
      ],
    });
    expect(prisma.contribution.aggregate).toHaveBeenCalledWith({
      where: { isSimulated: true }, _sum: { totalAmount: true },
    });
    expect(prisma.contributionAllocation.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { contribution: { isSimulated: true } },
    }));
    expect(prisma.disbursementSchedule.aggregate).toHaveBeenCalledWith({
      where: {
        isSimulated: true,
        status: "PROCESSED",
        processedAt: { not: null },
        transfer: {
          isSimulated: true,
          status: "RELEASED",
        },
      },
      _sum: { amount: true },
    });
  });

  test("returns genuine zero totals when no qualifying records exist", async () => {
    prisma.contribution.aggregate.mockResolvedValue({ _sum: { totalAmount: null } });
    prisma.contributionAllocation.findMany.mockResolvedValue([]);
    prisma.disbursementSchedule.aggregate.mockResolvedValue({ _sum: { amount: null } });
    const result = await getPublicTransparencyTotals();
    expect(result.receivedAmount).toBe("0");
    expect(result.allocatedAmount).toBe("0.00");
    expect(result.disbursedAmount).toBe("0");
    expect(result.allocations).toHaveLength(5);
  });
});
