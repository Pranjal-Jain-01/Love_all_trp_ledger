const prisma = require("../database/prisma");



function createError(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}

async function registerOrganisation(userId, data) {

    return prisma.$transaction(async (tx) => {

        // 1. Check whether user exists
        const user = await tx.user.findUnique({
            where: {
                id: userId
            }
        });

        if (!user) {
            throw createError("User not found", 404);
        }

        // 2. Check whether user already belongs to an NGO
        if (user.organisationId) {
            throw createError(
                "User already belongs to an organisation",
                409
            );
        }

        // 3. Check duplicate registration number
        const existingOrganisation =
            await tx.organisation.findUnique({
                where: {
                    registrationNumber: data.registrationNumber
                }
            });

        if (existingOrganisation) {
            throw createError(
                "Organisation is already registered",
                409
            );
        }

        // 4. Create organisation
        const organisation = await tx.organisation.create({
            data: {
                legalName: data.legalName,
                displayName: data.displayName,

                organisationType: data.organisationType,
                legalForm: data.legalForm,

                registrationNumber: data.registrationNumber,

                officialEmail: data.officialEmail,
                phone: data.phone,

                address: data.address,
                city: data.city,
                state: data.state,
                pincode: data.pincode,
                website: data.website,

                // Never accept VERIFIED from frontend
                status: "PENDING_REVIEW"
            }
        });

        // 5. Link registering user to organisation
        // updateMany makes the one-organisation rule safer
        const updatedUser = await tx.user.updateMany({
            where: {
                id: userId,
                organisationId: null
            },
            data: {
                organisationId: organisation.id,
                organisationRole: "ORG_ADMIN",
                organisationMembershipStatus: "PENDING"
            }
        });

        if (updatedUser.count !== 1) {
            throw createError(
                "User is already linked to an organisation",
                409
            );
        }

        // 6. Return organisation details
        return organisation;

    }, {
        isolationLevel: "Serializable"
    });
}


async function getOrganisationById(organisationId) {
  return await prisma.organisation.findUnique({
    where: {
      id: organisationId
    },
    select: {
      id: true,
      legalName: true,
      displayName: true,
      organisationType: true,
      legalForm: true,
      registrationNumber: true,
      officialEmail: true,
      phone: true,
      address: true,
      city: true,
      state: true,
      pincode: true,
      website: true,
      status: true,
      createdAt: true,
      updatedAt: true
    }
  });
}


module.exports = {
    registerOrganisation,
    getOrganisationById, 
    createError
};