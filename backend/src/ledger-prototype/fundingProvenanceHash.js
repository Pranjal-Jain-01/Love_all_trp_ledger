const { createHash } = require("crypto");

const SNAPSHOT_FIELDS = [
  "version",
  "organisationId",
  "contributionId",
  "paymentReferenceCode",
  "contributionSource",
  "contributionPurpose",
  "contributionAmount",
  "allocationId",
  "fundPoolId",
  "fundPoolName",
  "allocationAmount",
  "fundingSourceId",
  "transferId",
  "transferAmount",
  "disbursementScheduleId",
  "disbursementAmount",
  "currency",
  "processedAt",
  "validatedAt",
];

function canonicalSnapshot(snapshot) {
  if (!snapshot || typeof snapshot !== "object" || Array.isArray(snapshot)) {
    throw new Error("Financial provenance snapshot is malformed");
  }
  const canonical = {};
  for (const field of SNAPSHOT_FIELDS) {
    if (snapshot[field] === undefined || snapshot[field] === null) {
      throw new Error(`Financial provenance snapshot is missing ${field}`);
    }
    canonical[field] = snapshot[field];
  }
  return JSON.stringify(canonical);
}

function hashSnapshot(snapshot) {
  return createHash("sha256")
    .update("loveall-field-funding-provenance-v1\0", "utf8")
    .update(canonicalSnapshot(snapshot), "utf8")
    .digest("hex");
}

module.exports = { canonicalSnapshot, hashSnapshot };
