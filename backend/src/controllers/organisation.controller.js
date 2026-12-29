const organisationService = require("../services/organisation.service");
const { createError } = require("../services/organisation.service");
const prisma = require("../database/prisma");

async function fieldWorkerCanAccessOrganisation(userId, organisationId) {
  if (!userId || !organisationId) return false;

  const [membership, assignment] = await Promise.all([
    prisma.organisationMembership.findFirst({
      where: { userId, organisationId, role: "FIELD_WORKER", isActive: true },
      select: { id: true },
    }),
    prisma.programmeAssignment.findFirst({
      where: {
        userId,
        isActive: true,
        programme: { is: { organisationId } },
      },
      select: { id: true },
    }),
  ]);

  return Boolean(membership || assignment);
}

async function registerOrganisation(req, res, next) {
  try {
    // 1. Get logged-in user ID from authentication middleware
    const userId = req.user.id;

    // 2. Get organisation information
    const data = req.body;

    // 3. Validate required fields
    const requiredFields = [
      "legalName",
      "organisationType",
      "legalForm",
      "registrationNumber",
      "officialEmail"
    ];

    for (const field of requiredFields) {
      if (
        !data[field] ||
        typeof data[field] !== "string" ||
        !data[field].trim()
      ) {
        return res.status(400).json({
          success: false,
          message: `${field} is required`
        });
      }
    }

    // 4. Validate organisation type
    const allowedTypes = [
      "NGO",
      "FOUNDATION",
      "COMPANY"
    ];

    if (!allowedTypes.includes(data.organisationType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid organisation type"
      });
    }

    // 5. Validate legal form
    const allowedForms = [
      "TRUST",
      "SOCIETY",
      "SECTION_8_COMPANY",
      "OTHER"
    ];

    if (!allowedForms.includes(data.legalForm)) {
      return res.status(400).json({
        success: false,
        message: "Invalid legal form"
      });
    }

    // 6. Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(data.officialEmail)) {
      return res.status(400).json({
        success: false,
        message: "Invalid official email"
      });
    }

    // 7. Call service
    const organisation = await organisationService.registerOrganisation(userId, data);

    // 8. Return success
    return res.status(201).json({
      success: true,
      message: "Organisation registered successfully",
      organisation
    });

  } catch (error) {
    next(error);
  }
}

async function getMyOrganisation(req, res, next) {
  try {
    const organisationId = req.user.organisationId;

    if (!organisationId) {
      return res.status(404).json({
        success: false,
        message: "No organisation linked to this account"
      });
    }

    const role = (req.user.organisationRole || req.user.role || "").toUpperCase();
    if (role === "FIELD_WORKER" &&
        !await fieldWorkerCanAccessOrganisation(req.user.id, organisationId)) {
      return res.status(403).json({
        success: false,
        message: "An active organisation membership or programme assignment is required",
      });
    }

    const organisation = await organisationService.getOrganisationById(organisationId);

    if (!organisation) {
      return res.status(404).json({
        success: false,
        message: "Organisation not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Organisation details fetched successfully",
      data: organisation
    });

  } catch (error) {
    next(error);
  }
}

// List organisations (admin endpoint)
async function listOrganisations(req, res, next) {
  try {
    const { page = 1, limit = 10, search, status } = req.query;
    const result = await organisationService.listOrganisations({
      page: parseInt(page),
      limit: parseInt(limit),
      search,
      status
    });

    return res.status(200).json({
      success: true,
      message: "Organisations fetched successfully",
      data: result.organisations,
      pagination: result.pagination
    });
  } catch (error) {
    next(error);
  }
}

// Get organisation by ID
async function getOrganisationById(req, res, next) {
  try {
    const { id } = req.params;
    const role = (req.user.organisationRole || req.user.role || "").toUpperCase();
    if (role === "FIELD_WORKER" &&
        !await fieldWorkerCanAccessOrganisation(req.user.id, id)) {
      return res.status(403).json({
        success: false,
        message: "You are not assigned to this organisation",
      });
    }

    const organisation = await organisationService.getOrganisationById(id);

    if (!organisation) {
      return res.status(404).json({
        success: false,
        message: "Organisation not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Organisation fetched successfully",
      data: organisation
    });
  } catch (error) {
    next(error);
  }
}

// Update organisation
async function updateOrganisation(req, res, next) {
  try {
    const { id } = req.params;
    const data = req.body;

    const organisation = await organisationService.updateOrganisation(id, data);

    return res.status(200).json({
      success: true,
      message: "Organisation updated successfully",
      data: organisation
    });
  } catch (error) {
    if (error.statusCode === 404) {
      return res.status(404).json({
        success: false,
        message: "Organisation not found"
      });
    }
    if (error.statusCode === 400) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
    next(error);
  }
}

// Delete organisation
async function deleteOrganisation(req, res, next) {
  try {
    const { id } = req.params;
    await organisationService.deleteOrganisation(id);

    return res.status(200).json({
      success: true,
      message: "Organisation deleted successfully"
    });
  } catch (error) {
    if (error.statusCode === 404) {
      return res.status(404).json({
        success: false,
        message: "Organisation not found"
      });
    }
    if (error.statusCode === 400) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
    next(error);
  }
}

// Get organisation members
async function getOrganisationMembers(req, res, next) {
  try {
    const { id } = req.params;
    const { page = 1, limit = 10, role, status } = req.query;

    const result = await organisationService.getOrganisationMembers(id, {
      page: parseInt(page),
      limit: parseInt(limit),
      role,
      status
    });

    return res.status(200).json({
      success: true,
      message: "Members fetched successfully",
      data: result.members,
      pagination: result.pagination
    });
  } catch (error) {
    next(error);
  }
}

// Add member to organisation (invite)
async function addOrganisationMember(req, res, next) {
  try {
    const { id } = req.params;
    const { email, role } = req.body;

    if (!email || !role) {
      return res.status(400).json({
        success: false,
        message: "Email and role are required"
      });
    }

    const result = await organisationService.inviteUser(id, email, role, req.user.id);

    return res.status(200).json({
      success: true,
      message: result.message,
      data: result
    });
  } catch (error) {
    if (error.statusCode === 400) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
    next(error);
  }
}

// Update member role
async function updateOrganisationMember(req, res, next) {
  try {
    const { id, userId } = req.params;
    const { organisationRole } = req.body;

    if (!organisationRole) {
      return res.status(400).json({
        success: false,
        message: "organisationRole is required"
      });
    }

    const member = await organisationService.updateMemberRole(id, userId, organisationRole, req.user.id);

    return res.status(200).json({
      success: true,
      message: "Member role updated successfully",
      data: member
    });
  } catch (error) {
    if (error.statusCode === 404) {
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }
    if (error.statusCode === 400) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
    next(error);
  }
}

// Remove member (deactivate)
async function removeOrganisationMember(req, res, next) {
  try {
    const { id, userId } = req.params;

    const member = await organisationService.removeMember(id, userId, req.user.id);

    return res.status(200).json({
      success: true,
      message: "Member removed successfully",
      data: member
    });
  } catch (error) {
    if (error.statusCode === 404) {
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }
    if (error.statusCode === 400) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
    next(error);
  }
}

// Get organisation settings
async function getOrganisationSettings(req, res, next) {
  try {
    const { id } = req.params;
    const settings = await organisationService.getOrganisationSettings(id);

    if (!settings) {
      return res.status(404).json({
        success: false,
        message: "Organisation not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Settings fetched successfully",
      data: settings
    });
  } catch (error) {
    next(error);
  }
}

// Update organisation settings
async function updateOrganisationSettings(req, res, next) {
  try {
    const { id } = req.params;
    const data = req.body;

    const settings = await organisationService.updateOrganisationSettings(id, data);

    return res.status(200).json({
      success: true,
      message: "Settings updated successfully",
      data: settings
    });
  } catch (error) {
    if (error.statusCode === 404) {
      return res.status(404).json({
        success: false,
        message: "Organisation not found"
      });
    }
    if (error.statusCode === 400) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
    next(error);
  }
}

// Accept invitation
async function acceptInvitation(req, res, next) {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: "Token is required"
      });
    }

    const result = await organisationService.acceptInvitation(token);

    return res.status(200).json({
      success: true,
      message: "Invitation accepted successfully",
      data: result
    });
  } catch (error) {
    if (error.statusCode === 400) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
    next(error);
  }
}

module.exports = {
  registerOrganisation,
  getMyOrganisation,
  listOrganisations,
  getOrganisationById,
  updateOrganisation,
  deleteOrganisation,
  getOrganisationMembers,
  addOrganisationMember,
  updateOrganisationMember,
  removeOrganisationMember,
  getOrganisationSettings,
  updateOrganisationSettings,
  acceptInvitation
};
