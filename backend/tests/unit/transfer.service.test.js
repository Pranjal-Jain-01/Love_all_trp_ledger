jest.mock("../../src/database/prisma.js", () => ({
  $transaction: jest.fn()
}));

const prisma = require("../../src/database/prisma.js");
const { Prisma } = require("@prisma/client");

const {validateAndReleaseTransfer} = require("../../src/services/transfer.service.js");

const validInput = {
  sourceId: "FUND-1",
  partnerId: "PARTNER-1",
  purpose: "EDUCATION",
  amount: 2500
};
const validActor = {
  userId: "USER-ORG-ADMIN-1",
  organisationId: "ORG-1",
};

function callTransfer(input = validInput, actor = validActor) {
  return validateAndReleaseTransfer(input, actor);
}

function setupTransaction({
  source = {},
  partner = {},
  balanceUpdateCount = 1
} = {}) {
  const validSource = {
    id: "FUND-1",
    isActive: true,
    sourceType: "DOMESTIC_DONATION",
    allowedPurposes: ["EDUCATION"],
    availableBalance: new Prisma.Decimal("10000"),
    currency: "INR",
    organisationId: validActor.organisationId,
    ...source
  };

  const validPartner = {
    id: "PARTNER-1",
    isActive: true,
    registrationStatus: "VERIFIED",
    eligiblePurposes: ["EDUCATION"],
    csr1Status: "VERIFIED",
    twelveABStatus: "VERIFIED",
    eightyGStatus: "VERIFIED",
    organisationId: null,
    ...partner
  };
  let transferRecord;
  let disbursementRecord;

  const tx = {
    user: {
      findUnique: jest.fn().mockResolvedValue({
        id: validActor.userId,
        organisationId: validActor.organisationId,
        organisationRole: "ORG_ADMIN",
        organisationMembershipStatus: "ACTIVE",
      }),
    },
    organisationMembership: {
      findUnique: jest.fn().mockResolvedValue({ role: "ORG_ADMIN", isActive: true }),
    },
    organisation: {
      findUnique: jest.fn().mockResolvedValue({ id: validActor.organisationId, status: "ACTIVE" }),
    },
    fundingSource: {
      findUnique: jest.fn().mockResolvedValue(validSource),
      updateMany: jest.fn().mockResolvedValue({
        count: balanceUpdateCount
      })
    },

    partner: {
      findUnique: jest.fn().mockResolvedValue(validPartner)
    },

    transfer: {
      create: jest.fn().mockImplementation(async ({ data }) => {
        transferRecord = { id: "TRANSFER-1", ...data };
        return transferRecord;
      }),
      update: jest.fn().mockImplementation(async ({ data }) => {
        transferRecord = { ...transferRecord, ...data };
        return transferRecord;
      }),
    },
    disbursementSchedule: {
      create: jest.fn().mockImplementation(async ({ data }) => {
        disbursementRecord = { id: "DISBURSEMENT-1", ...data };
        return disbursementRecord;
      }),
      findUnique: jest.fn().mockImplementation(async () => ({
        id: disbursementRecord?.id,
        transfer: { status: transferRecord?.status },
      })),
      update: jest.fn().mockImplementation(async ({ data }) => {
        disbursementRecord = { ...disbursementRecord, ...data };
        return disbursementRecord;
      }),
    }
  };

  prisma.$transaction.mockImplementation(
    async (callback) => callback(tx)
  );

  return tx;
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe("Transfer Service Unit Tests", () => {

  // 1. Valid transfer

  test("should approve and release a valid transfer", async () => {
    const tx = setupTransaction();

    const result = await callTransfer();

    expect(result.accepted).toBe(true);
    expect(result.status).toBe("RELEASED");
    expect(result.errors).toEqual([]);

    expect(tx.transfer.create).toHaveBeenCalled();
    expect(tx.transfer.create.mock.calls[0][0].data.isSimulated).toBe(false);
    expect(tx.fundingSource.updateMany).toHaveBeenCalled();
    expect(tx.disbursementSchedule.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        transferId: "TRANSFER-1",
        amount: expect.any(Prisma.Decimal),
        status: "SCHEDULED",
        isSimulated: false,
      }),
    });
    expect(tx.disbursementSchedule.update).toHaveBeenCalledWith({
      where: { id: "DISBURSEMENT-1" },
      data: expect.objectContaining({ status: "PROCESSED", processedAt: expect.any(Date) }),
    });
    expect(tx.transfer.update).toHaveBeenCalledTimes(1);
    expect(tx.transfer.update).toHaveBeenLastCalledWith({
      where: { id: "TRANSFER-1" },
      data: expect.objectContaining({ status: "RELEASED", releasedAt: expect.any(Date) }),
    });
    expect(result.transfer.status).toBe("RELEASED");
    expect(result.transfer).not.toHaveProperty("processedAt");
  });

  test("propagates disbursement failure so the release transaction cannot commit", async () => {
    const tx = setupTransaction();
    const error = new Error("schedule processing failed");
    tx.disbursementSchedule.create.mockRejectedValueOnce(error);

    await expect(callTransfer()).rejects.toBe(error);

    expect(prisma.$transaction).toHaveBeenCalledTimes(1);
    expect(tx.fundingSource.updateMany).toHaveBeenCalledTimes(1);
    expect(tx.transfer.update).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ status: "RELEASED" }),
    }));
  });

  test("marks a transfer and processed disbursement simulated only when its funding source is simulated", async () => {
    const tx = setupTransaction({ source: { isSimulated: true } });
    const result = await callTransfer({ ...validInput, isSimulated: false });

    expect(result.accepted).toBe(true);
    expect(tx.transfer.create.mock.calls[0][0].data.isSimulated).toBe(true);
    expect(tx.disbursementSchedule.create.mock.calls[0][0].data.isSimulated).toBe(true);
    expect(result.disbursement.status).toBe("PROCESSED");
    expect(result.disbursement.isSimulated).toBe(true);
    expect(result.transfer.isSimulated).toBe(true);
  });

  test.each([
    ["missing actor", undefined],
    ["actor without an organisation", { userId: validActor.userId }],
  ])("rejects an unauthorised %s before opening a transaction", async (_label, actor) => {
    await expect(validateAndReleaseTransfer(validInput, actor)).rejects.toMatchObject({ statusCode: 403 });
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  test.each([
    ["pending membership", { role: "ORG_ADMIN", isActive: false }],
    ["inactive organisation membership", { role: "ORG_ADMIN", isActive: false }],
    ["wrong membership role", { role: "FIELD_WORKER", isActive: true }],
  ])("rejects an admin with %s", async (_label, membership) => {
    const tx = setupTransaction();
    tx.organisationMembership.findUnique.mockResolvedValue(membership);

    await expect(callTransfer()).rejects.toMatchObject({ statusCode: 403, code: "TRANSFER_FORBIDDEN" });
    expect(tx.transfer.create).not.toHaveBeenCalled();
    expect(tx.fundingSource.updateMany).not.toHaveBeenCalled();
  });

  test("rejects a funding source owned by another organisation without exposing or changing it", async () => {
    const tx = setupTransaction({ source: { organisationId: "ORG-2" } });

    const result = await callTransfer();

    expect(result.accepted).toBe(false);
    expect(result.errors).toContain("Funding source not found or not accessible");
    expect(tx.transfer.create).not.toHaveBeenCalled();
    expect(tx.fundingSource.updateMany).not.toHaveBeenCalled();
  });

  test("rejects a partner owned by another organisation while allowing shared directory partners", async () => {
    const tx = setupTransaction({ partner: { organisationId: "ORG-2" } });

    const result = await callTransfer();

    expect(result.accepted).toBe(false);
    expect(result.errors).toContain("Destination partner not found or not accessible");
    expect(tx.transfer.create).not.toHaveBeenCalled();
    expect(tx.fundingSource.updateMany).not.toHaveBeenCalled();
  });

  test("retries a serialization conflict and preserves serializable transaction options", async () => {
    const tx = setupTransaction();
    prisma.$transaction.mockRejectedValueOnce(Object.assign(new Error("serialization conflict"), { code: "P2034" }));

    const result = await callTransfer();

    expect(result.accepted).toBe(true);
    expect(prisma.$transaction).toHaveBeenCalledTimes(2);
    expect(prisma.$transaction.mock.calls[1][1]).toMatchObject({
      isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
    });
    expect(tx.fundingSource.updateMany).toHaveBeenCalledTimes(1);
  });

  // 2. Missing funding source

  test("should reject when funding source does not exist", async () => {
    const tx = setupTransaction();

    tx.fundingSource.findUnique.mockResolvedValue(null);

    const result = await callTransfer();

    expect(result.accepted).toBe(false);
    expect(result.status).toBe("REJECTED");
    expect(result.errors).toContain("Funding source not found or not accessible");

    expect(tx.partner.findUnique).not.toHaveBeenCalled();
  });

  // 3. Missing partner

  test("should reject when destination partner does not exist", async () => {
    const tx = setupTransaction();

    tx.partner.findUnique.mockResolvedValue(null);

    const result = await callTransfer();

    expect(result.accepted).toBe(false);
    expect(result.errors).toContain("Destination partner not found or not accessible");
  });

  // 4. Inactive funding source

  test("should reject an inactive funding source", async () => {
    setupTransaction({
      source: { isActive: false }
    });

    const result = await callTransfer();

    expect(result.accepted).toBe(false);
    expect(result.errors).toContain("Funding source is inactive");
  });

  // 5. Foreign contribution

test("should block foreign contribution onward transfers", async () => {
  const tx = setupTransaction({
    source: {
      sourceType: "FOREIGN_CONTRIBUTION"
    }
  });

  const result = await callTransfer();

  expect(result.accepted).toBe(false);
  expect(result.status).toBe("REJECTED");

  expect(result.errors).toContain(
    "Foreign-contribution onward transfers are prohibited"
  );

  expect(tx.fundingSource.updateMany).not.toHaveBeenCalled();
});

test("a rejected partner transfer does not deduct source balance", async () => {
  const tx = setupTransaction({
    source: { availableBalance: new Prisma.Decimal("10000.00") },
    partner: { registrationStatus: "PENDING" },
  });

  const result = await callTransfer();

  expect(result.status).toBe("REJECTED");
  expect(result.errors).toContain("Partner registration is not verified");
  expect(tx.fundingSource.updateMany).not.toHaveBeenCalled();
  const source = await tx.fundingSource.findUnique.mock.results[0].value;
  expect(source.availableBalance.toString()).toBe("10000");
    expect(tx.transfer.create.mock.calls[0][0].data).toMatchObject({
      status: "REJECTED",
      rejectionReason: "Partner registration is not verified",
      validationErrors: ["Partner registration is not verified"],
      isSimulated: false,
    });
    expect(tx.transfer.create.mock.calls[0][0].data.checkedAt).toBeInstanceOf(Date);
    expect(tx.disbursementSchedule.create).not.toHaveBeenCalled();
});

// 6. Unknown funding source type

test("should reject an unknown funding source type", async () => {
  const tx = setupTransaction({
    source: {
      sourceType: "UNKNOWN_DONATION"
    }
  });

  const result = await callTransfer();

  expect(result.accepted).toBe(false);
  expect(result.status).toBe("REJECTED");

  expect(result.errors).toContain(
    "Unknown or unsupported funding source type"
  );

  expect(tx.fundingSource.updateMany).not.toHaveBeenCalled();
});

  // 6. Purpose compatibility

  test("should reject an unauthorized funding purpose", async () => {
    setupTransaction();

    const result = await callTransfer({
      ...validInput,
      purpose: "HEALTHCARE"
    });

    expect(result.accepted).toBe(false);
    expect(result.errors).toContain(
      "Funding source does not allow this purpose"
    );
  });

  // 7. Inactive partner

  test("should reject an inactive partner", async () => {
    setupTransaction({
      partner: { isActive: false }
    });

    const result = await callTransfer();

    expect(result.accepted).toBe(false);
    expect(result.errors).toContain("Partner is inactive");
  });

  // 8. Unverified registration

 test.each([
  ["PENDING", "pending"],
  ["REJECTED", "rejected"],
  [null, "missing/null"],
  [undefined, "missing/undefined"]
])(
  "should reject partner when registration status is %s",
  async (status) => {
    const tx = setupTransaction({
      partner: {
        registrationStatus: status
      }
    });

    const result = await callTransfer();

    expect(result.accepted).toBe(false);
    expect(result.status).toBe("REJECTED");

    expect(result.errors).toContain(
      "Partner registration is not verified"
    );

    expect(tx.fundingSource.updateMany).not.toHaveBeenCalled();
  }
);

  // 9. Partner purpose eligibility

  test("should reject an ineligible partner", async () => {
    setupTransaction({
      partner: { eligiblePurposes: ["HEALTHCARE"] }
    });

    const result = await callTransfer();

    expect(result.accepted).toBe(false);
    expect(result.errors).toContain(
      "Partner is not eligible for this purpose"
    );
  });

  // 10. CSR registrations

  test.each([
    ["csr1Status", "CSR-1 verification failed"],
    ["twelveABStatus", "12AB verification failed"],
    ["eightyGStatus", "80G verification failed"]
  ])(
    "should reject CSR transfer when %s is invalid",
    async (field, expectedError) => {
      setupTransaction({
        source: { sourceType: "CORPORATE_CSR" },
        partner: { [field]: "EXPIRED" }
      });

      const result = await callTransfer();

      expect(result.accepted).toBe(false);
      expect(result.errors).toContain(expectedError);
    }
  );

  // 11. Insufficient balance

  test("should reject a transfer when balance is insufficient", async () => {
    setupTransaction({
      source: {
        availableBalance: new Prisma.Decimal("100")
      }
    });

    const result = await callTransfer();

    expect(result.accepted).toBe(false);
    expect(result.errors).toContain(
      "Insufficient funding source balance"
    );
  });

  // 12. Concurrent balance update

  test("should reject if balance update fails during release", async () => {
    const tx = setupTransaction({
      balanceUpdateCount: 0
    });

    const result = await callTransfer();

    expect(result.accepted).toBe(false);
    expect(result.status).toBe("REJECTED");
    expect(result.errors).toContain(
      "Funding source is inactive or balance is insufficient at release time"
    );

    expect(tx.transfer.update).toHaveBeenCalled();
  });

  // 13. Input validation

  test.each([
    [
      { ...validInput, sourceId: "" },
      "Source ID and Partner ID are required"
    ],
    [
      { ...validInput, partnerId: "" },
      "Source ID and Partner ID are required"
    ],
    [
      { ...validInput, purpose: "INVALID" },
      "Invalid funding purpose"
    ],
    [
      { ...validInput, amount: null },
      "A valid transfer amount is required"
    ],
    [
      { ...validInput, amount: "abc" },
      "Invalid transfer amount"
    ],
    [
      { ...validInput, amount: 0 },
      "Transfer amount must be positive and have at most 2 decimal places"
    ],
    [
      { ...validInput, amount: -100 },
      "Transfer amount must be positive and have at most 2 decimal places"
    ],
    [
      { ...validInput, amount: 10.123 },
      "Transfer amount must be positive and have at most 2 decimal places"
    ],
    [
      { ...validInput, amount: "1000000000000" },
      "Transfer amount must be positive and have at most 2 decimal places"
    ]
  ])(
    "should reject invalid input",
    async (input, expectedError) => {
      await expect(
        callTransfer(input)
      ).rejects.toThrow(expectedError);

      expect(prisma.$transaction).not.toHaveBeenCalled();
    }
  );

  // 14. Numeric string amount

  test("should accept a valid numeric amount supplied as a string", async () => {
    setupTransaction();

    const result = await callTransfer({
      ...validInput,
      amount: "2500.50"
    });

    expect(result.accepted).toBe(true);
    expect(result.status).toBe("RELEASED");
  });

});
