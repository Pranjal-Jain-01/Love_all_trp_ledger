const organisationService =require("../services/organisation.servies");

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

module.exports = {
    registerOrganisation
};