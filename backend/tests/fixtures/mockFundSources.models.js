const mockFundSources = [
  {
    id: "FUND-DOMESTIC",
    type: "DOMESTIC_DONATION",
    status: "AVAILABLE",
    allowedPurposes: ["EDUCATION", "HEALTHCARE"]
  },
  {
    id: "FUND-CSR",
    type: "CORPORATE_CSR",
    status: "AVAILABLE",
    allowedPurposes: ["EDUCATION"]
  },
  {
    id: "FUND-FOREIGN",
    type: "FOREIGN_CONTRIBUTION",
    status: "AVAILABLE",
    allowedPurposes: ["EDUCATION"]
  },
  {
    id: "FUND-INACTIVE",
    type: "DOMESTIC_DONATION",
    status: "BLOCKED",
    allowedPurposes: ["EDUCATION"]
  }
];

module.exports = { mockFundSources };