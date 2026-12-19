const programmeService = require("../services/programme.service");
const { requireRole } = require("../middleware/role.middleware");

// List programmes for organisation
async function listProgrammes(req, res) {
  try {
    const organisationId = req.user.organisationId;

    if (!organisationId) {
      return res.status(400).json({
        success: false,
        message: "User not associated with an organisation",
      });
    }

    const result = await programmeService.listOrganisationProgrammes(organisationId, req.query);

    res.json({
      success: true,
      message: "Programmes fetched successfully",
      ...result,
    });
  } catch (error) {
    console.error("List programmes error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch programmes",
    });
  }
}

// Get programme by ID
async function getProgrammeById(req, res) {
  try {
    const { id } = req.params;
    const organisationId = req.user.organisationId;

    const programme = await programmeService.getProgrammeById(id);

    // Check if programme belongs to user's organisation (unless admin)
    if (programme.organisationId !== organisationId && req.user.role !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    res.json({
      success: true,
      message: "Programme fetched successfully",
      data: programme,
    });
  } catch (error) {
    console.error("Get programme error:", error);
    res.status(error.message === "Programme not found" ? 404 : 500).json({
      success: false,
      message: error.message || "Failed to fetch programme",
    });
  }
}

// Create programme
async function createProgramme(req, res) {
  try {
    const organisationId = req.user.organisationId;

    if (!organisationId) {
      return res.status(400).json({
        success: false,
        message: "User not associated with an organisation",
      });
    }

    // Only ORG_ADMIN can create programmes
    if (req.user.organisationRole !== "ORG_ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Only organisation admins can create programmes",
      });
    }

    const programme = await programmeService.createProgramme(organisationId, req.body);

    res.status(201).json({
      success: true,
      message: "Programme created successfully",
      data: programme,
    });
  } catch (error) {
    console.error("Create programme error:", error);
    res.status(400).json({
      success: false,
      message: error.message || "Failed to create programme",
    });
  }
}

// Update programme
async function updateProgramme(req, res) {
  try {
    const { id } = req.params;
    const organisationId = req.user.organisationId;

    const programme = await programmeService.getProgrammeById(id);

    // Check permissions
    if (programme.organisationId !== organisationId && req.user.role !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    if (req.user.organisationRole !== "ORG_ADMIN" && req.user.role !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Only organisation admins can update programmes",
      });
    }

    const updated = await programmeService.updateProgramme(id, req.body);

    res.json({
      success: true,
      message: "Programme updated successfully",
      data: updated,
    });
  } catch (error) {
    console.error("Update programme error:", error);
    res.status(error.message === "Programme not found" ? 404 : 400).json({
      success: false,
      message: error.message || "Failed to update programme",
    });
  }
}

// Delete programme
async function deleteProgramme(req, res) {
  try {
    const { id } = req.params;
    const organisationId = req.user.organisationId;

    const programme = await programmeService.getProgrammeById(id);

    // Check permissions
    if (programme.organisationId !== organisationId && req.user.role !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    if (req.user.organisationRole !== "ORG_ADMIN" && req.user.role !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Only organisation admins can delete programmes",
      });
    }

    await programmeService.deleteProgramme(id);

    res.json({
      success: true,
      message: "Programme deleted successfully",
    });
  } catch (error) {
    console.error("Delete programme error:", error);
    res.status(error.message === "Programme not found" ? 404 : 400).json({
      success: false,
      message: error.message || "Failed to delete programme",
    });
  }
}

// Publish programme
async function publishProgramme(req, res) {
  try {
    const { id } = req.params;
    const organisationId = req.user.organisationId;

    const programme = await programmeService.getProgrammeById(id);

    // Check permissions
    if (programme.organisationId !== organisationId && req.user.role !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    if (req.user.organisationRole !== "ORG_ADMIN" && req.user.role !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Only organisation admins can publish programmes",
      });
    }

    const updated = await programmeService.publishProgramme(id);

    res.json({
      success: true,
      message: "Programme published successfully",
      data: updated,
    });
  } catch (error) {
    console.error("Publish programme error:", error);
    res.status(error.message === "Programme not found" ? 404 : 400).json({
      success: false,
      message: error.message || "Failed to publish programme",
    });
  }
}

// Archive programme
async function archiveProgramme(req, res) {
  try {
    const { id } = req.params;
    const organisationId = req.user.organisationId;

    const programme = await programmeService.getProgrammeById(id);

    // Check permissions
    if (programme.organisationId !== organisationId && req.user.role !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    if (req.user.organisationRole !== "ORG_ADMIN" && req.user.role !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Only organisation admins can archive programmes",
      });
    }

    const updated = await programmeService.archiveProgramme(id);

    res.json({
      success: true,
      message: "Programme archived successfully",
      data: updated,
    });
  } catch (error) {
    console.error("Archive programme error:", error);
    res.status(error.message === "Programme not found" ? 404 : 400).json({
      success: false,
      message: error.message || "Failed to archive programme",
    });
  }
}

// Get programme statistics
async function getProgrammeStats(req, res) {
  try {
    const { id } = req.params;
    const organisationId = req.user.organisationId;

    const programme = await programmeService.getProgrammeById(id);

    // Check permissions
    if (programme.organisationId !== organisationId && req.user.role !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const stats = await programmeService.getProgrammeStats(id);

    res.json({
      success: true,
      message: "Programme statistics fetched successfully",
      data: stats,
    });
  } catch (error) {
    console.error("Get programme stats error:", error);
    res.status(error.message === "Programme not found" ? 404 : 500).json({
      success: false,
      message: error.message || "Failed to fetch programme statistics",
    });
  }
}

// Duplicate programme
async function duplicateProgramme(req, res) {
  try {
    const { id } = req.params;
    const organisationId = req.user.organisationId;

    const programme = await programmeService.getProgrammeById(id);

    // Check permissions
    if (programme.organisationId !== organisationId && req.user.role !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    if (req.user.organisationRole !== "ORG_ADMIN" && req.user.role !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Only organisation admins can duplicate programmes",
      });
    }

    const duplicated = await programmeService.duplicateProgramme(id, req.body);

    res.status(201).json({
      success: true,
      message: "Programme duplicated successfully",
      data: duplicated,
    });
  } catch (error) {
    console.error("Duplicate programme error:", error);
    res.status(error.message === "Programme not found" ? 404 : 400).json({
      success: false,
      message: error.message || "Failed to duplicate programme",
    });
  }
}

module.exports = {
  listProgrammes,
  getProgrammeById,
  createProgramme,
  updateProgramme,
  deleteProgramme,
  publishProgramme,
  archiveProgramme,
  getProgrammeStats,
  duplicateProgramme,
};