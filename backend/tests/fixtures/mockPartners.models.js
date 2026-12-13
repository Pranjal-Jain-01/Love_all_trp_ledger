const mockPartners = [
  {
    id: "PARTNER-VALID",
    registrationStatus: "ACTIVE",
    approved: true,
    eligiblePurposes: ["EDUCATION", "HEALTHCARE"],
    registrations: {
      csr1: { status: "VALID" },
      twelveAB: { status: "VALID" },
      eightyG: { status: "VALID" }
    }
  },
  {
    id: "PARTNER-INACTIVE",
    registrationStatus: "PENDING",
    approved: true,
    eligiblePurposes: ["EDUCATION"],
    registrations: {
      csr1: { status: "VALID" },
      twelveAB: { status: "VALID" },
      eightyG: { status: "VALID" }
    }
  },
  {
    id: "PARTNER-UNAPPROVED",
    registrationStatus: "ACTIVE",
    approved: false,
    eligiblePurposes: ["EDUCATION"],
    registrations: {
      csr1: { status: "VALID" },
      twelveAB: { status: "VALID" },
      eightyG: { status: "VALID" }
    }
  },
  {
    id: "PARTNER-HEALTHCARE-ONLY",
    registrationStatus: "ACTIVE",
    approved: true,
    eligiblePurposes: ["HEALTHCARE"],
    registrations: {
      csr1: { status: "VALID" },
      twelveAB: { status: "VALID" },
      eightyG: { status: "VALID" }
    }
  },
  {
    id: "PARTNER-CSR-MISSING-80G",
    registrationStatus: "ACTIVE",
    approved: true,
    eligiblePurposes: ["EDUCATION"],
    registrations: {
      csr1: { status: "VALID" },
      twelveAB: { status: "VALID" }
    }
  }
];

module.exports = { mockPartners };