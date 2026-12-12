const express = require("express");
const { validateTransfer } = require("../services/transferGate.js");

const router = express.Router();

// Temporary simulated transfer ledger.
// Replace with PostgreSQL/Prisma persistence later.
const releasedTransfers = [];

router.post("/release", (req, res) => {
  const {
    sourceId,
    purpose,
    destinationPartnerId,
    amount
  } = req.body;

  // Basic request validation
  if (
    !sourceId ||
    !purpose ||
    !destinationPartnerId ||
    typeof amount !== "number" ||
    !Number.isFinite(amount) ||
    amount <= 0
  ) {
    return res.status(400).json({
      status: "REJECTED",
      message: "Invalid transfer request."
    });
  }

  // Run server-side transfer gate
  const validation = validateTransfer({
    sourceId,
    purpose,
    destinationPartnerId
  });

  // Reject if ANY check fails
  if (!validation.approved) {
    return res.status(403).json({
      status: "REJECTED",
      message: "Transfer validation failed.",
      reasons: validation.reasons
    });
  }

  // Simulated release (no real money movement)
  const transfer = {
    id: `TXN-${Date.now()}`,
    sourceId,
    purpose,
    destinationPartnerId,
    amount,
    status: "RELEASED",
    releasedAt: new Date().toISOString()
  };

  releasedTransfers.push(transfer);

  return res.status(201).json({
    status: "RELEASED",
    message: "Transfer passed all validation checks.",
    transfer
  });
});

module.exports = router;