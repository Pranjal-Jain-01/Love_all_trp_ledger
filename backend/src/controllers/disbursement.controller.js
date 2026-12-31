const disbursementService = require("../services/disbursement.service");

function sendDisbursementError(res, error, fallbackMessage) {
  const statusCode = Number.isInteger(error.statusCode) ? error.statusCode : 500;
  return res.status(statusCode).json({
    success: false,
    ...(error.code ? { code: error.code } : {}),
    message: statusCode === 500 ? fallbackMessage : error.message,
  });
}

async function listDisbursements(req, res) {
  try {
    const filters = {
      transferId: req.query.transferId,
      status: req.query.status,
      scheduledDateBefore: req.query.scheduledDateBefore,
      scheduledDateAfter: req.query.scheduledDateAfter,
    };
    const pagination = {
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 10,
    };

    const result = await disbursementService.listDisbursements(filters, pagination);
    res.json({ success: true, message: "Disbursements fetched successfully", ...result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function getDisbursementById(req, res) {
  try {
    const disbursement = await disbursementService.getDisbursementById(req.params.id);
    if (!disbursement) {
      return res.status(404).json({ success: false, message: "Disbursement not found" });
    }
    res.json({ success: true, message: "Disbursement fetched successfully", data: disbursement });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function createDisbursement(req, res) {
  try {
    const disbursement = await disbursementService.createDisbursement(req.body);
    res.status(201).json({ success: true, message: "Disbursement created successfully", data: disbursement });
  } catch (error) {
    sendDisbursementError(res, error, "Failed to create disbursement");
  }
}

async function updateDisbursement(req, res) {
  try {
    const disbursement = await disbursementService.updateDisbursement(req.params.id, req.body);
    res.json({ success: true, message: "Disbursement updated successfully", data: disbursement });
  } catch (error) {
    sendDisbursementError(res, error, "Failed to update disbursement");
  }
}

async function deleteDisbursement(req, res) {
  try {
    await disbursementService.deleteDisbursement(req.params.id);
    res.json({ success: true, message: "Disbursement deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function processDisbursement(req, res) {
  try {
    const disbursement = await disbursementService.processDisbursement(req.params.id, req.user.id);
    res.json({ success: true, message: "Disbursement processed successfully", data: disbursement });
  } catch (error) {
    sendDisbursementError(res, error, "Failed to process disbursement");
  }
}

async function cancelDisbursement(req, res) {
  try {
    const disbursement = await disbursementService.cancelDisbursement(req.params.id, req.body.reason);
    res.json({ success: true, message: "Disbursement cancelled successfully", data: disbursement });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function getUpcoming(req, res) {
  try {
    const days = parseInt(req.query.days) || 7;
    const disbursements = await disbursementService.getUpcomingDisbursements(days);
    res.json({ success: true, message: "Upcoming disbursements fetched successfully", data: disbursements });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function exportDisbursements(req, res) {
  try {
    const filters = {
      status: req.query.status,
      transferId: req.query.transferId,
    };
    const disbursements = await disbursementService.exportDisbursements(filters);
    res.json({ success: true, message: "Disbursements exported successfully", data: disbursements });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

module.exports = {
  listDisbursements,
  getDisbursementById,
  createDisbursement,
  updateDisbursement,
  deleteDisbursement,
  processDisbursement,
  cancelDisbursement,
  getUpcoming,
  exportDisbursements,
};
