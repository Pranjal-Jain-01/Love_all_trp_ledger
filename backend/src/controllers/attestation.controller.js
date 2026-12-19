const attestationService = require("../services/attestation.service");

async function listAttestations(req, res) {
  try {
    const filters = {
      activityId: req.query.activityId,
      level: req.query.level,
      decision: req.query.decision,
      reviewerId: req.query.reviewerId,
    };
    const pagination = {
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 10,
    };

    const result = await attestationService.listAttestations(filters, pagination);
    res.json({ success: true, message: "Attestations fetched successfully", ...result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function getAttestationById(req, res) {
  try {
    const attestation = await attestationService.getAttestationById(req.params.id);
    if (!attestation) {
      return res.status(404).json({ success: false, message: "Attestation not found" });
    }
    res.json({ success: true, message: "Attestation fetched successfully", data: attestation });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function createAttestation(req, res) {
  try {
    const attestation = await attestationService.createAttestation({
      ...req.body,
      reviewerId: req.user.id,
    });
    res.status(201).json({ success: true, message: "Attestation created successfully", data: attestation });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function updateAttestation(req, res) {
  try {
    const attestation = await attestationService.updateAttestation(req.params.id, req.body);
    res.json({ success: true, message: "Attestation updated successfully", data: attestation });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function deleteAttestation(req, res) {
  try {
    await attestationService.deleteAttestation(req.params.id);
    res.json({ success: true, message: "Attestation deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function getActivityAttestations(req, res) {
  try {
    const attestations = await attestationService.getActivityAttestations(req.params.activityId);
    res.json({ success: true, message: "Activity attestations fetched successfully", data: attestations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function submitAttestation(req, res) {
  try {
    const attestation = await attestationService.submitAttestation(req.params.id, req.user.id, req.body);
    res.json({ success: true, message: "Attestation submitted successfully", data: attestation });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function verifyAttestation(req, res) {
  try {
    const attestation = await attestationService.verifyAttestation(req.params.id, req.user.id);
    res.json({ success: true, message: "Attestation verified successfully", data: attestation });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

module.exports = {
  listAttestations,
  getAttestationById,
  createAttestation,
  updateAttestation,
  deleteAttestation,
  getActivityAttestations,
  submitAttestation,
  verifyAttestation,
};