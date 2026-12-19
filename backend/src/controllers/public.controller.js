const publicService = require("../services/public.service");

async function getPublicOrganisations(req, res) {
  try {
    const filters = { search: req.query.search };
    const pagination = { page: parseInt(req.query.page) || 1, limit: parseInt(req.query.limit) || 10 };
    const result = await publicService.getPublicOrganisations(filters, pagination);
    res.json({ success: true, message: "Public organisations fetched successfully", ...result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function getPublicOrganisationById(req, res) {
  try {
    const organisation = await publicService.getPublicOrganisationById(req.params.id);
    if (!organisation) {
      return res.status(404).json({ success: false, message: "Organisation not found" });
    }
    res.json({ success: true, message: "Public organisation fetched successfully", data: organisation });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function getPublicProgrammes(req, res) {
  try {
    const filters = { organisationId: req.query.organisationId, search: req.query.search };
    const pagination = { page: parseInt(req.query.page) || 1, limit: parseInt(req.query.limit) || 10 };
    const result = await publicService.getPublicProgrammes(filters, pagination);
    res.json({ success: true, message: "Public programmes fetched successfully", ...result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function getPublicProgrammeById(req, res) {
  try {
    const programme = await publicService.getPublicProgrammeById(req.params.id);
    if (!programme) {
      return res.status(404).json({ success: false, message: "Programme not found" });
    }
    res.json({ success: true, message: "Public programme fetched successfully", data: programme });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function getPublicActivities(req, res) {
  try {
    const filters = { programmeId: req.query.programmeId, search: req.query.search };
    const pagination = { page: parseInt(req.query.page) || 1, limit: parseInt(req.query.limit) || 10 };
    const result = await publicService.getPublicActivities(filters, pagination);
    res.json({ success: true, message: "Public activities fetched successfully", ...result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function getPublicActivityById(req, res) {
  try {
    const activity = await publicService.getPublicActivityById(req.params.id);
    if (!activity) {
      return res.status(404).json({ success: false, message: "Activity not found" });
    }
    res.json({ success: true, message: "Public activity fetched successfully", data: activity });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function searchPublic(req, res) {
  try {
    const filters = { q: req.query.q };
    const pagination = { page: parseInt(req.query.page) || 1, limit: parseInt(req.query.limit) || 10 };
    const result = await publicService.searchPublic(filters, pagination);
    res.json({ success: true, message: "Public search results fetched successfully", ...result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function getPublicStats(req, res) {
  try {
    const stats = await publicService.getPublicStats();
    res.json({ success: true, message: "Public stats fetched successfully", data: stats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

module.exports = {
  getPublicOrganisations,
  getPublicOrganisationById,
  getPublicProgrammes,
  getPublicProgrammeById,
  getPublicActivities,
  getPublicActivityById,
  searchPublic,
  getPublicStats,
};