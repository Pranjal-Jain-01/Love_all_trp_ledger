
const mockFundSources = [
  {
    id: "FUND001",
    type: "CORPORATE_CSR",
    status: "AVAILABLE",
    allowedPurposes: ["EDUCATION", "HEALTH", "FOOD"]
  },
  {
    id: "FUND002",
    type: "DOMESTIC_DONATION",
    status: "AVAILABLE",
    allowedPurposes: ["EDUCATION", "HEALTH", "FOOD"]
  },
  {
    id: "FUND003",
    type: "FOREIGN_CONTRIBUTION",
    status: "AVAILABLE",
    allowedPurposes: ["EDUCATION", "HEALTH"]
  }
];

module.exports = mockFundSources;
