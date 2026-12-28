// Prototype-only simulated meal distribution jobs. This in-memory registry is
// authoritative for field capture and intentionally contains no personal data.
const jobs = [
  {
    jobId: "MEAL001",
    qrCode: "QR-MEAL001",
    description: "Simulated community meal distribution",
    locationGuidance: "Atria Community Kitchen",
    active: true,
  },
  {
    jobId: "MEAL002",
    qrCode: "QR-MEAL002",
    description: "Simulated weekend meal distribution",
    locationGuidance: "Northside Community Hall",
    active: true,
  },
  {
    jobId: "MEAL003",
    qrCode: "QR-MEAL003",
    description: "Simulated archived meal distribution",
    locationGuidance: "East Campus Kitchen",
    active: false,
  },
];

function findMealJob(identifier) {
  if (typeof identifier !== "string") return null;
  const normalized = identifier.trim().toUpperCase();
  if (!normalized || normalized.length > 80) return null;
  const job = jobs.find((item) => item.jobId === normalized || item.qrCode === normalized);
  if (!job || !job.active) return null;
  return {
    jobId: job.jobId,
    qrCode: job.qrCode,
    description: job.description,
    locationGuidance: job.locationGuidance,
    active: true,
    simulated: true,
  };
}

function resolveMealJob(jobId, qrCode) {
  const byId = findMealJob(jobId);
  if (!byId) return null;
  if (qrCode === undefined || qrCode === null || qrCode === "") return byId;
  const byQr = findMealJob(qrCode);
  return byQr && byQr.jobId === byId.jobId ? byId : null;
}

module.exports = { findMealJob, resolveMealJob };
