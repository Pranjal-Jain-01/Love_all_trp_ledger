jest.mock("../../src/database/prisma", () => ({
  $transaction: jest.fn(),
  disbursementSchedule: { update: jest.fn() },
}));

const prisma = require("../../src/database/prisma");
const disbursementService = require("../../src/services/disbursement.service");

const createInput = {
  transferId: "transfer-test",
  scheduledDate: "2026-12-31T00:00:00.000Z",
  amount: "4000.00",
  isSimulated: false,
};

function setupCreate(transfer) {
  const tx = {
    transfer: { findUnique: jest.fn().mockResolvedValue(transfer) },
    disbursementSchedule: { create: jest.fn().mockResolvedValue({ id: "schedule-test" }) },
  };
  prisma.$transaction.mockImplementation((callback) => callback(tx));
  return tx;
}

beforeEach(() => jest.clearAllMocks());

describe("disbursement transfer integrity", () => {
  test.each(["REJECTED", "PENDING"]) (
    "does not create a schedule for a %s transfer",
    async (status) => {
      const tx = setupCreate({ id: "transfer-test", status, isSimulated: true });

      await expect(disbursementService.createDisbursement(createInput)).rejects.toMatchObject({
        statusCode: 409,
        code: "TRANSFER_NOT_RELEASED",
      });

      expect(tx.disbursementSchedule.create).not.toHaveBeenCalled();
    }
  );

  test("rejects client requests to create a processed disbursement", async () => {
    const tx = setupCreate({ id: "transfer-test", status: "RELEASED", isSimulated: true });

    await expect(disbursementService.createDisbursement({
      ...createInput,
      status: "PROCESSED",
    })).rejects.toMatchObject({ statusCode: 400, code: "DISBURSEMENT_STATUS_MANAGED" });

    expect(prisma.$transaction).not.toHaveBeenCalled();
    expect(tx.disbursementSchedule.create).not.toHaveBeenCalled();
  });

  test("creates only a pending schedule for a released transfer and inherits its simulation marker", async () => {
    const tx = setupCreate({ id: "transfer-test", status: "RELEASED", isSimulated: true });

    await disbursementService.createDisbursement({ ...createInput, status: "PENDING" });

    expect(tx.disbursementSchedule.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ status: "PENDING", isSimulated: true }),
    }));
  });

  test.each(["REJECTED", "PENDING", null])(
    "does not process a schedule whose linked transfer status is %s",
    async (status) => {
      const tx = {
        disbursementSchedule: {
          findUnique: jest.fn().mockResolvedValue({
            id: "schedule-test",
            transfer: status === null ? null : { status },
          }),
          update: jest.fn(),
        },
      };

      prisma.$transaction.mockImplementation((callback) => callback(tx));
      await expect(disbursementService.processDisbursement("schedule-test"))
        .rejects.toMatchObject({ statusCode: 409, code: "TRANSFER_NOT_RELEASED" });

      expect(tx.disbursementSchedule.update).not.toHaveBeenCalled();
    }
  );

  test("processes a schedule only after confirming the linked transfer is released", async () => {
    const processed = { id: "schedule-test", status: "PROCESSED" };
    const tx = {
      disbursementSchedule: {
        findUnique: jest.fn().mockResolvedValue({ id: "schedule-test", transfer: { status: "RELEASED" } }),
        update: jest.fn().mockResolvedValue(processed),
      },
    };

    prisma.$transaction.mockImplementation((callback) => callback(tx));
    await expect(disbursementService.processDisbursement("schedule-test"))
      .resolves.toEqual(processed);

    expect(tx.disbursementSchedule.update).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ status: "PROCESSED", processedAt: expect.any(Date) }),
    }));
  });

  test.each([
    [{ status: "PROCESSED" }, "status"],
    [{ processedAt: "2026-12-31T00:00:00.000Z" }, "processedAt"],
  ])("blocks manual update of validated processing field %s", async (changes) => {
    await expect(disbursementService.updateDisbursement("schedule-test", changes))
      .rejects.toMatchObject({ statusCode: 400, code: "DISBURSEMENT_STATUS_MANAGED" });

    expect(prisma.disbursementSchedule.update).not.toHaveBeenCalled();
  });
});
