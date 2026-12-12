

 const mockPartners = [
  {
    id: "PARTNER001",
    name: "Hope Foundation",
    registrationStatus: "ACTIVE",
    approved: true,
    eligiblePurposes: ["EDUCATION", "HEALTH", "FOOD"],
    registrations: {
      csr1: { status: "VALID" },
      twelveAB: { status: "VALID" },
      eightyG: { status: "VALID" }
    }
  },
  {
    id: "PARTNER002",
    name: "Community Care Trust",
    registrationStatus: "ACTIVE",
    approved: true,
    eligiblePurposes: ["HEALTH", "FOOD"],
    registrations: {
      csr1: { status: "MISSING" },
      twelveAB: { status: "VALID" },
      eightyG: { status: "VALID" }
    }
  },
  {
    id: "PARTNER003",
    name: "Unverified Organisation",
    registrationStatus: "PENDING",
    approved: false,
    eligiblePurposes: ["EDUCATION"],
    registrations: {
      csr1: { status: "MISSING" },
      twelveAB: { status: "MISSING" },
      eightyG: { status: "MISSING" }
    }
  }
];

module.exports = mockPartners;
