const contributionService = require("../services/contribution.service");
const fundingSourceService = require("../services/fundingSource.service");

function isReferenceCodeUniqueViolation(error) {
  if (error?.code !== "P2002") return false;
  const target = error.meta?.target;
  const fields = Array.isArray(target) ? target : [target];
  return fields.some((field) => String(field || "").toLowerCase().includes("reference"));
}

function sendContributionError(res, error, defaultCode, defaultMessage) {
  const duplicateReference = isReferenceCodeUniqueViolation(error);
  const statusCode = Number.isInteger(error.statusCode) ? error.statusCode : duplicateReference ? 409 : 500;
  return res.status(statusCode).json({
    success: false,
    code: duplicateReference ? "DUPLICATE_CONTRIBUTION_REFERENCE" : error.code || defaultCode,
    message: statusCode === 500 ? defaultMessage : error.message,
  });
}

async function listContributions(req, res) {
  try {
    const filters = {
      source: req.query.source,
      purpose: req.query.purpose,
      isSimulated: req.query.isSimulated === "true" ? true : req.query.isSimulated === "false" ? false : undefined,
      referenceCode: req.query.referenceCode,
    };
    const pagination = {
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 10,
    };

    const result = await contributionService.listContributions(filters, pagination);
    res.json({ success: true, message: "Contributions fetched successfully", ...result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function getContributionById(req, res) {
  try {
    const contribution = await contributionService.getContributionById(req.params.id);
    if (!contribution) {
      return res.status(404).json({ success: false, message: "Contribution not found" });
    }
    res.json({ success: true, message: "Contribution fetched successfully", data: contribution });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function createContribution(req, res) {
  try {
    // Simulation status is a server-side decision; ordinary clients cannot set it.
    const contributionData = { ...(req.body || {}) };
    delete contributionData.isSimulated;
    const contribution = await contributionService.createContribution(contributionData);
    res.status(201).json({ success: true, message: "Contribution created successfully", data: contribution });
  } catch (error) {
    sendContributionError(res, error, "CONTRIBUTION_CREATION_FAILED", "Failed to create contribution");
  }
}

async function updateContribution(req, res) {
  try {
    const contribution = await contributionService.updateContribution(req.params.id, req.body);
    res.json({ success: true, message: "Contribution updated successfully", data: contribution });
  } catch (error) {
    sendContributionError(res, error, "CONTRIBUTION_UPDATE_FAILED", "Failed to update contribution");
  }
}

async function deleteContribution(req, res) {
  try {
    await contributionService.deleteContribution(req.params.id);
    res.json({ success: true, message: "Contribution deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function listFundPools(req, res) {
  try {
    const filters = { name: req.query.name };
    const pagination = { page: parseInt(req.query.page) || 1, limit: parseInt(req.query.limit) || 10 };
    const result = await contributionService.listFundPools(filters, pagination);
    res.json({ success: true, message: "Fund pools fetched successfully", ...result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function createFundPool(req, res) {
  try {
    const fundPool = await contributionService.createFundPool(req.body);
    res.status(201).json({ success: true, message: "Fund pool created successfully", data: fundPool });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function updateFundPool(req, res) {
  try {
    const fundPool = await contributionService.updateFundPool(req.params.id, req.body);
    res.json({ success: true, message: "Fund pool updated successfully", data: fundPool });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function deleteFundPool(req, res) {
  try {
    await contributionService.deleteFundPool(req.params.id);
    res.json({ success: true, message: "Fund pool deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function createFundingSourceFromAllocation(req, res) {
  try {
    const fundingSource = await fundingSourceService.createFundingSourceFromAllocation({
      allocationId: req.params.allocationId,
      userId: req.user.id,
    });
    return res.status(201).json({
      success: true,
      message: "Funding source created from contribution allocation",
      data: fundingSource,
    });
  } catch (error) {
    const statusCode = Number.isInteger(error.statusCode) ? error.statusCode : 500;
    return res.status(statusCode).json({
      success: false,
      code: error.code || "FUNDING_SOURCE_CREATION_FAILED",
      message: statusCode === 500 ? "Failed to create funding source" : error.message,
    });
  }
}

async function getFundPoolAllocations(req, res) {
  try {
    const allocations = await contributionService.getFundPoolAllocations(req.params.id);
    res.json({ success: true, message: "Fund pool allocations fetched successfully", data: allocations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

module.exports = {
  listContributions,
  getContributionById,
  createContribution,
  updateContribution,
  deleteContribution,
  listFundPools,
  createFundPool,
  updateFundPool,
  deleteFundPool,
  getFundPoolAllocations,
  createFundingSourceFromAllocation,
};
