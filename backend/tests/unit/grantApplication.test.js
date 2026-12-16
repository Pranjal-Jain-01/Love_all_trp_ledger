
const {
  calculateGrantApplication
} = require("../../src/services/grantApplication.service");

describe("Grant Application Service Unit Tests", () => {

  // 1. GENERAL donation calculation.
  test("should calculate 85% for a GENERAL donation", () => {
    const result = calculateGrantApplication({
      donationType: "GENERAL",
      grossGrant: "100000.00"
    });

    expect(result).toEqual({
      isSimulated: true,
      donationType: "GENERAL",
      grossGrant: "100000.00",
      applicationPercentage: "85",
      countedCharitableApplication: "85000.00",
      notCounted: "15000.00"
    });
  });

  // 2. CORPUS donation calculation.
  test("should calculate 0% for a CORPUS donation", () => {
    const result = calculateGrantApplication({
      donationType: "CORPUS",
      grossGrant: "100000.00"
    });

    expect(result).toEqual({
      isSimulated: true,
      donationType: "CORPUS",
      grossGrant: "100000.00",
      applicationPercentage: "0",
      countedCharitableApplication: "0.00",
      notCounted: "100000.00"
    });
  });

  // 3. Gross grant must remain unchanged.
  test.each(["GENERAL", "CORPUS"])(
    "should preserve gross grant for %s donations",
    (donationType) => {
      const result = calculateGrantApplication({
        donationType,
        grossGrant: "100000.00"
      });

      expect(result.grossGrant).toBe("100000.00");
    }
  );

  // 4. Decimal calculation accuracy.
  test("should calculate decimal amounts accurately", () => {
    const result = calculateGrantApplication({
      donationType: "GENERAL",
      grossGrant: "1234.56"
    });

    expect(result.grossGrant).toBe("1234.56");
    expect(result.countedCharitableApplication).toBe("1049.38");
    expect(result.notCounted).toBe("185.18");
  });

  // 5. Donation type validation.
  test("should reject an unknown donation type", () => {
    expect(() =>
      calculateGrantApplication({
        donationType: "INVALID",
        grossGrant: "100000"
      })
    ).toThrow("Invalid donation type");
  });

  // 6. Invalid amount validation.
  test.each([
    [undefined, "A valid gross grant amount is required"],
    [null, "A valid gross grant amount is required"],
    ["", "A valid gross grant amount is required"],
    ["abc", "Invalid gross grant amount"],
    [0, "Gross grant must be greater than zero"],
    [-100, "Gross grant must be greater than zero"],
    ["10.999", "Gross grant amount must have at most 2 decimal places"],
    ["1000000000000", "Gross grant must not exceed 999999999999.99"]
  ])(
    "should reject an invalid gross grant amount: %s",
    (grossGrant, expectedError) => {
      expect(() =>
        calculateGrantApplication({
          donationType: "GENERAL",
          grossGrant
        })
      ).toThrow(expectedError);
    }
  );

  // 7. Simulation label.
  test("should mark the calculation as simulated", () => {
    const result = calculateGrantApplication({
      donationType: "GENERAL",
      grossGrant: "5000"
    });

    expect(result.isSimulated).toBe(true);
  });

  // 8. Donation type normalization.
  test("should normalize lowercase donation types", () => {
    const result = calculateGrantApplication({
      donationType: "general",
      grossGrant: "1000"
    });

    expect(result.donationType).toBe("GENERAL");
    expect(result.countedCharitableApplication).toBe("850.00");
  });

});
