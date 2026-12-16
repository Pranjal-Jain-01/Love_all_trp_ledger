
const VALID_DONATION_TYPES = new Set(["GENERAL", "CORPUS"]);

// Maximum amount supported by Decimal(14, 2).
const MAX_GROSS_GRANT_PAISE = 99999999999999n;

function validationError(message) {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
}

// Convert rupees into integer paise without floating-point calculations.
function parseGrossGrantToPaise(amount) {
  if (
    amount === undefined ||
    amount === null ||
    (typeof amount === "string" && amount.trim() === "")
  ) {
    throw validationError("A valid gross grant amount is required");
  }

  if (!["string", "number"].includes(typeof amount)) {
    throw validationError("A valid gross grant amount is required");
  }

  const amountString = String(amount).trim();

  if (!/^-?\d+(?:\.\d+)?$/.test(amountString)) {
    throw validationError("Invalid gross grant amount");
  }

  const isNegative = amountString.startsWith("-");
  const unsignedAmount = isNegative
    ? amountString.slice(1)
    : amountString;

  const [rupees, paise = ""] = unsignedAmount.split(".");

  if (paise.length > 2) {
    throw validationError(
      "Gross grant amount must have at most 2 decimal places"
    );
  }

  let totalPaise =
    BigInt(rupees) * 100n +
    BigInt(paise.padEnd(2, "0") || "0");

  if (isNegative) {
    totalPaise = -totalPaise;
  }

  if (totalPaise <= 0n) {
    throw validationError("Gross grant must be greater than zero");
  }

  if (totalPaise > MAX_GROSS_GRANT_PAISE) {
    throw validationError(
      "Gross grant must not exceed 999999999999.99"
    );
  }

  return totalPaise;
}

// Convert integer paise into a two-decimal rupee string.
function formatPaise(amountInPaise) {
  const rupees = amountInPaise / 100n;
  const paise = amountInPaise % 100n;

  return `${rupees}.${paise.toString().padStart(2, "0")}`;
}

// Main grant calculation service.
function calculateGrantApplication(input = {}) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw validationError("A valid request body is required");
  }

  const donationType =
    typeof input.donationType === "string"
      ? input.donationType.trim().toUpperCase()
      : "";

  if (!VALID_DONATION_TYPES.has(donationType)) {
    throw validationError("Invalid donation type");
  }

  const grossGrantPaise = parseGrossGrantToPaise(input.grossGrant);

  let applicationPercentage;
  let countedPaise;

  if (donationType === "GENERAL") {
    applicationPercentage = "85";

    // Calculate 85%, rounded to the nearest paise.
    countedPaise = (grossGrantPaise * 85n + 50n) / 100n;
  } else {
    // CORPUS donations have 0% charitable application.
    applicationPercentage = "0";
    countedPaise = 0n;
  }

  // Gross grant is never reduced.
  const notCountedPaise = grossGrantPaise - countedPaise;

  return {
    isSimulated: true,
    donationType,
    grossGrant: formatPaise(grossGrantPaise),
    applicationPercentage,
    countedCharitableApplication: formatPaise(countedPaise),
    notCounted: formatPaise(notCountedPaise)
  };
}

module.exports = {
  calculateGrantApplication
};
