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
    ...partner
  };

  const tx = {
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
      create: jest.fn().mockImplementation(async ({ data }) => ({
        id: "TRANSFER-1",
        ...data
      })),

      update: jest.fn().mockImplementation(async ({ data }) => ({
        id: "TRANSFER-1",
        ...data
      }))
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

    const result = await validateAndReleaseTransfer(validInput);

    expect(result.accepted).toBe(true);
    expect(result.status).toBe("RELEASED");
    expect(result.errors).toEqual([]);

    expect(tx.transfer.create).toHaveBeenCalled();
    expect(tx.fundingSource.updateMany).toHaveBeenCalled();
    expect(tx.transfer.update).toHaveBeenCalled();
  });

  // 2. Missing funding source

  test("should reject when funding source does not exist", async () => {
    const tx = setupTransaction();

    tx.fundingSource.findUnique.mockResolvedValue(null);

    const result = await validateAndReleaseTransfer(validInput);

    expect(result.accepted).toBe(false);
    expect(result.status).toBe("REJECTED");
    expect(result.errors).toContain("Funding source not found");

    expect(tx.partner.findUnique).not.toHaveBeenCalled();
  });

  // 3. Missing partner

  test("should reject when destination partner does not exist", async () => {
    const tx = setupTransaction();

    tx.partner.findUnique.mockResolvedValue(null);

    const result = await validateAndReleaseTransfer(validInput);

    expect(result.accepted).toBe(false);
    expect(result.errors).toContain("Destination partner not found");
  });

  // 4. Inactive funding source

  test("should reject an inactive funding source", async () => {
    setupTransaction({
      source: { isActive: false }
    });

    const result = await validateAndReleaseTransfer(validInput);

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

  const result = await validateAndReleaseTransfer(validInput);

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

  const result = await validateAndReleaseTransfer(validInput);

  expect(result.status).toBe("REJECTED");
  expect(result.errors).toContain("Partner registration is not verified");
  expect(tx.fundingSource.updateMany).not.toHaveBeenCalled();
  const source = await tx.fundingSource.findUnique.mock.results[0].value;
  expect(source.availableBalance.toString()).toBe("10000");
});

// 6. Unknown funding source type

test("should reject an unknown funding source type", async () => {
  const tx = setupTransaction({
    source: {
      sourceType: "UNKNOWN_DONATION"
    }
  });

  const result = await validateAndReleaseTransfer(validInput);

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

    const result = await validateAndReleaseTransfer({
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

    const result = await validateAndReleaseTransfer(validInput);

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

    const result = await validateAndReleaseTransfer(validInput);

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

    const result = await validateAndReleaseTransfer(validInput);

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

      const result = await validateAndReleaseTransfer(validInput);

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

    const result = await validateAndReleaseTransfer(validInput);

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

    const result = await validateAndReleaseTransfer(validInput);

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
        validateAndReleaseTransfer(input)
      ).rejects.toThrow(expectedError);

      expect(prisma.$transaction).not.toHaveBeenCalled();
    }
  );

  // 14. Numeric string amount

  test("should accept a valid numeric amount supplied as a string", async () => {
    setupTransaction();

    const result = await validateAndReleaseTransfer({
      ...validInput,
      amount: "2500.50"
    });

    expect(result.accepted).toBe(true);
    expect(result.status).toBe("RELEASED");
  });

});
