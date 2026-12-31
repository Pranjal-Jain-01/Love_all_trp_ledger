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

async function getPublicTransparencyTotals(req, res) {
  try {
    const totals = await publicService.getPublicTransparencyTotals();
    res.json({ success: true, message: "Simulated public totals fetched successfully", data: totals });
  } catch (error) {
    const sanitizeDiagnosticText = (value) => String(value ?? "")
      .replace(/\b(?:postgres(?:ql)?|https?):\/\/\S+/gi, "[redacted-url]")
      .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, "[redacted-email]")
      .replace(/\b(password|passwd|token|authorization|secret|credential)\s*[:=]\s*[^\s,;]+/gi, "$1=[redacted]");
    const identifier = (value) => typeof value === "string" && /^[A-Za-z0-9_.\"`-]+$/.test(value)
      ? value
      : undefined;
    const meta = error && typeof error === "object" && error.meta && typeof error.meta === "object"
      ? error.meta
      : {};
    const diagnostic = {
      name: sanitizeDiagnosticText(error?.name || "Error"),
      code: identifier(error?.code),
      message: sanitizeDiagnosticText(error?.message || "No error message provided"),
      model: identifier(meta.modelName || meta.model),
      column: identifier(meta.column || meta.field_name || meta.fieldName),
      table: identifier(meta.table),
    };
    console.error("Public transparency totals request failed", diagnostic);
    res.status(500).json({ success: false, message: "Public totals are temporarily unavailable" });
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
  getPublicTransparencyTotals,
};
