const {
  uploadRegistrationDocument
} = require("../services/organisationRegistration.service");

const ALLOWED_TYPES = [
  "TRUST_DEED",
  "SOCIETY_CERTIFICATE",
  "SECTION_8_CERTIFICATE",
  "CSR1",
  "TWELVE_AB",
  "EIGHTY_G",
  "FCRA"
];

async function uploadOrganisationRegistration(req, res, next) {
  try {
    const {
      registrationType,
      registrationNumber,
      issuingAuthority,
      validFrom,
      validUntil
    } = req.body;

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a registration document"
      });
    }

    if (
      !ALLOWED_TYPES.includes(registrationType) ||
      !registrationNumber
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid registration type and number are required"
      });
    }

    const isValidDate = (value) =>
      !value || !Number.isNaN(Date.parse(value));

    if (!isValidDate(validFrom) || !isValidDate(validUntil)) {
      return res.status(400).json({
        success: false,
        message: "Invalid registration date"
      });
    }

    if (
      validFrom &&
      validUntil &&
      new Date(validUntil) < new Date(validFrom)
    ) {
      return res.status(400).json({
        success: false,
        message: "Expiry date cannot be before issue date"
      });
    }

    const registration = await uploadRegistrationDocument({
      organisationId: req.user.organisationId,
      submittedBy: req.user.id,
      registrationType,
      registrationNumber,
      issuingAuthority,
      validFrom,
      validUntil,
      file: req.file
    });

    return res.status(201).json({
      success: true,
      message: "Registration document uploaded for verification",
      data: registration
    });

  } catch (error) {
    next(error);
  }
}

module.exports = {
  uploadOrganisationRegistration
};