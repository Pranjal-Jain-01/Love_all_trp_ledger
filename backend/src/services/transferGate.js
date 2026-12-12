const { mockPartners } = require("../models/mockPartners.models.js");
const { mockFundSources } = require("../models/mockFundSources.models.js");

function validateTransfer({
  sourceId,
  purpose,
  destinationPartnerId
}) {
  // DEFAULT: REJECT
  const result = {
    approved: false,
    status: "REJECTED",
    reasons: []
  };

  // CHECK 1: Verify source
  const source = mockFundSources.find(
    (fund) => fund.id === sourceId
  );

  if (!source) {
    result.reasons.push("Invalid fund source.");
    return result;
  }

  if (source.status !== "AVAILABLE") {
    result.reasons.push("Fund source is not available.");
    return result;
  }

  // CHECK 2: Block foreign contribution onward transfers
  if (source.type === "FOREIGN_CONTRIBUTION") {
    result.reasons.push(
      "Onward transfer of foreign contributions is prohibited."
    );
    return result;
  }

  // CHECK 3: Verify purpose
  if (!purpose || !source.allowedPurposes.includes(purpose)) {
    result.reasons.push(
      "Purpose is not permitted for this fund source."
    );
    return result;
  }

  // CHECK 4: Verify destination
  const partner = mockPartners.find(
    (item) => item.id === destinationPartnerId
  );

  if (!partner) {
    result.reasons.push("Destination partner does not exist.");
    return result;
  }

  if (
    partner.registrationStatus !== "ACTIVE" ||
    partner.approved !== true
  ) {
    result.reasons.push(
      "Partner registration is not active or approved."
    );
    return result;
  }

  // CHECK 5: Verify destination purpose eligibility
  if (!partner.eligiblePurposes.includes(purpose)) {
    result.reasons.push(
      "Destination partner is not eligible for this purpose."
    );
    return result;
  }

  // CHECK 6: CSR-specific registration checks
  if (source.type === "CORPORATE_CSR") {
    const registrations = partner.registrations;

    if (
      registrations?.csr1?.status !== "VALID" ||
      registrations?.twelveAB?.status !== "VALID" ||
      registrations?.eightyG?.status !== "VALID"
    ) {
      result.reasons.push(
        "CSR transfer requires valid CSR-1, 12AB and 80G registrations."
      );
      return result;
    }
  }

  // ALL CHECKS PASSED
  return {
    approved: true,
    status: "APPROVED",
    reasons: ["All transfer validation checks passed."]
  };
}

module.exports = { validateTransfer };