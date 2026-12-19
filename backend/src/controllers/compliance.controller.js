const complianceService = require("../services/compliance.service");

async function listCompliance(req, res) {
  try {
    const filters = {
      entityType: req.query.entityType,
      entityId: req.query.entityId,
      status: req.query.status,
      dueDateBefore: req.query.dueDateBefore,
      dueDateAfter: req.query.dueDateAfter,
    };
    const pagination = {
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 10,
    };

    const result = await complianceService.listCompliance(filters, pagination);
    res.json({ success: true, message: "Compliance items fetched successfully", ...result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function getComplianceById(req, res) {
  try {
    const compliance = await complianceService.getComplianceById(req.params.id);
    if (!compliance) {
      return res.status(404).json({ success: false, message: "Compliance item not found" });
    }
    res.json({ success: true, message: "Compliance item fetched successfully", data: compliance });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function createCompliance(req, res) {
  try {
    const compliance = await complianceService.createCompliance(req.body);
    res.status(201).json({ success: true, message: "Compliance item created successfully", data: compliance });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function updateCompliance(req, res) {
  try {
    const compliance = await complianceService.updateCompliance(req.params.id, req.body);
    res.json({ success: true, message: "Compliance item updated successfully", data: compliance });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function deleteCompliance(req, res) {
  try {
    await complianceService.deleteCompliance(req.params.id);
    res.json({ success: true, message: "Compliance item deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function getDashboard(req, res) {
  try {
    const filters = {
      entityType: req.query.entityType,
      entityId: req.query.entityId,
    };
    const dashboard = await complianceService.getComplianceDashboard(filters);
    res.json({ success: true, message: "Compliance dashboard fetched successfully", data: dashboard });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function getReport(req, res) {
  try {
    const filters = {
      entityType: req.query.entityType,
      entityId: req.query.entityId,
      status: req.query.status,
    };
    const report = await complianceService.getComplianceReport(filters);
    res.json({ success: true, message: "Compliance report fetched successfully", data: report });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function checkEntityCompliance(req, res) {
  try {
    const { entityType, entityId } = req.params;
    const result = await complianceService.checkEntityCompliance(entityType, entityId);
    res.json({ success: true, message: "Entity compliance checked successfully", data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

module.exports = {
  listCompliance,
  getComplianceById,
  createCompliance,
  updateCompliance,
  deleteCompliance,
  getDashboard,
  getReport,
  checkEntityCompliance,
};