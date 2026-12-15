const organisationService =require("../services/organisation.service");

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
        const organisation =
            await organisationService.registerOrganisation(
                userId,
                data
            );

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
const {
  getOrganisationById
} = require("../services/organisation.service");

async function getMyOrganisation(req, res, next) {
  try {
    const organisationId = req.user.organisationId;

    if (!organisationId) {
      return res.status(404).json({
        success: false,
        message: "No organisation linked to this account"
      });
    }

    const organisation = await getOrganisationById(organisationId);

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



async function updateNgoProfile(req, res) {
    try {
        // 1. Get logged-in user and NGO ID
        const userId = req.user.id;
        const organisationId = req.params.organisationId;

        // 2. Get updated details
        const { name } = req.body;

        // 3. Validate input
        if (!name || !name.trim()) {
            return res.status(400).json({
                message: "NGO name is required"
            });
        }

        // 4. Check whether user is an NGO Admin
        const admin = await prisma.organisationMembership.findFirst({
            where: {
                userId,
                organisationId,
                role: "ORG_ADMIN",
                isActive: true
            }
        });

        if (!admin) {
            return res.status(403).json({
                message: "Only NGO Admin can update NGO profile"
            });
        }

        // 5. Check whether NGO exists
        const ngo = await prisma.organisation.findFirst({
            where: {
                id: organisationId,
                organisationType: "NGO",
                status: "ACTIVE"
            }
        });

        if (!ngo) {
            return res.status(404).json({
                message: "NGO not found"
            });
        }

        // 6. Update NGO profile
        const updatedNgo = await prisma.organisation.update({
            where: {
                id: organisationId
            },
            data: {
                name: name.trim()
            }
        });

        // 7. Send response
        return res.status(200).json({
            message: "NGO profile updated successfully",
            ngo: updatedNgo
        });

    } catch (error) {
        console.error("Update NGO Profile Error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}

module.exports = {
    registerOrganisation
    ,updateNgoProfile
    registerOrganisation,
    getMyOrganisation
};