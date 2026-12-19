const prisma = require("../database/prisma");

function createError(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}

async function listOrganisations(params = {}) {
    const { page = 1, limit = 10, search, status } = params;
    const skip = (page - 1) * limit;
    const take = limit;

    const where = {};
    if (search) {
        where.OR = [
            { legalName: { contains: search, mode: 'insensitive' } },
            { displayName: { contains: search, mode: 'insensitive' } },
            { registrationNumber: { contains: search, mode: 'insensitive' } }
        ];
    }
    if (status) {
        where.status = status;
    }

    const [organisations, total] = await Promise.all([
        prisma.organisation.findMany({
            where,
            skip,
            take,
            orderBy: { createdAt: 'desc' },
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
                updatedAt: true,
                _count: {
                    select: { users: true }
                }
            }
        }),
        prisma.organisation.count({ where })
    ]);

    return {
        organisations,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit)
        }
    };
}

async function getOrganisationById(organisationId) {
    return await prisma.organisation.findUnique({
        where: { id: organisationId },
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

async function updateOrganisation(organisationId, data) {
    const allowedFields = [
        'legalName', 'displayName', 'organisationType', 'legalForm',
        'officialEmail', 'phone', 'address', 'city', 'state', 'pincode', 'website'
    ];

    const updateData = {};
    for (const field of allowedFields) {
        if (data[field] !== undefined) {
            updateData[field] = data[field];
        }
    }

    // Validate email if provided
    if (updateData.officialEmail) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(updateData.officialEmail)) {
            throw createError("Invalid official email", 400);
        }
    }

    // Validate organisation type if provided
    if (updateData.organisationType) {
        const allowedTypes = ['NGO', 'FOUNDATION', 'COMPANY'];
        if (!allowedTypes.includes(updateData.organisationType)) {
            throw createError("Invalid organisation type", 400);
        }
    }

    // Validate legal form if provided
    if (updateData.legalForm) {
        const allowedForms = ['TRUST', 'SOCIETY', 'SECTION_8_COMPANY', 'OTHER'];
        if (!allowedForms.includes(updateData.legalForm)) {
            throw createError("Invalid legal form", 400);
        }
    }

    const organisation = await prisma.organisation.update({
        where: { id: organisationId },
        data: updateData,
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

    return organisation;
}

async function deleteOrganisation(organisationId) {
    // Check if organisation has users
    const userCount = await prisma.user.count({
        where: { organisationId }
    });

    if (userCount > 0) {
        throw createError("Cannot delete organisation with linked users", 400);
    }

    // Check if organisation has registrations
    const regCount = await prisma.organisationRegistration.count({
        where: { organisationId }
    });

    if (regCount > 0) {
        throw createError("Cannot delete organisation with registrations", 400);
    }

    await prisma.organisation.delete({
        where: { id: organisationId }
    });

    return { success: true };
}

// Get organisation members
async function getOrganisationMembers(organisationId, params = {}) {
    const { page = 1, limit = 10, role, status } = params;
    const skip = (page - 1) * limit;
    const take = limit;

    const where = { organisationId };
    if (role) where.organisationRole = role;
    if (status) where.organisationMembershipStatus = status;

    const [members, total] = await Promise.all([
        prisma.user.findMany({
            where,
            skip,
            take,
            orderBy: { createdAt: 'desc' },
            select: {
                id: true,
                username: true,
                email: true,
                organisationRole: true,
                organisationMembershipStatus: true,
                createdAt: true
            }
        }),
        prisma.user.count({ where })
    ]);

    return {
        members,
        pagination: { page, limit, total, totalPages: Math.ceil(total / limit) }
    };
}

// Update member role
async function updateMemberRole(organisationId, userId, newRole, changedByUserId) {
    const ALLOWED_ROLES = [
        "ORG_ADMIN",
        "FINANCE_OFFICER",
        "FIELD_WORKER",
        "SUPERVISOR",
        "INDEPENDENT_VERIFIER",
        "AUDITOR"
    ];

    if (!ALLOWED_ROLES.includes(newRole)) {
        throw createError("Invalid employee role", 400);
    }

    // Check if target user belongs to the organisation
    const targetUser = await prisma.user.findFirst({
        where: { id: userId, organisationId }
    });

    if (!targetUser) {
        throw createError("Employee not found in your organisation", 404);
    }

    // Prevent changing own role
    if (userId === changedByUserId) {
        throw createError("You cannot change your own role", 400);
    }

    // Check if changing last admin
    if (targetUser.organisationRole === 'ORG_ADMIN' && newRole !== 'ORG_ADMIN') {
        const adminCount = await prisma.user.count({
            where: { organisationId, organisationRole: 'ORG_ADMIN', organisationMembershipStatus: 'ACTIVE' }
        });
        if (adminCount <= 1) {
            throw createError("Cannot remove the last organisation admin", 400);
        }
    }

    const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: { organisationRole: newRole },
        select: {
            id: true,
            username: true,
            email: true,
            organisationRole: true,
            organisationMembershipStatus: true
        }
    });

    return updatedUser;
}

// Remove member (deactivate)
async function removeMember(organisationId, userId, changedByUserId) {
    // Check if target user belongs to the organisation
    const targetUser = await prisma.user.findFirst({
        where: { id: userId, organisationId }
    });

    if (!targetUser) {
        throw createError("Employee not found in your organisation", 404);
    }

    // Prevent removing self
    if (userId === changedByUserId) {
        throw createError("You cannot remove yourself", 400);
    }

    // Check if removing last active admin
    if (targetUser.organisationRole === 'ORG_ADMIN' && targetUser.organisationMembershipStatus === 'ACTIVE') {
        const adminCount = await prisma.user.count({
            where: { organisationId, organisationRole: 'ORG_ADMIN', organisationMembershipStatus: 'ACTIVE' }
        });
        if (adminCount <= 1) {
            throw createError("Cannot remove the last active organisation admin", 400);
        }
    }

    const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: { organisationMembershipStatus: 'INACTIVE' },
        select: {
            id: true,
            username: true,
            email: true,
            organisationRole: true,
            organisationMembershipStatus: true
        }
    });

    return updatedUser;
}

// Get organisation settings (placeholder - extend based on needs)
async function getOrganisationSettings(organisationId) {
    const org = await prisma.organisation.findUnique({
        where: { id: organisationId },
        select: {
            id: true,
            legalName: true,
            displayName: true,
            officialEmail: true,
            phone: true,
            address: true,
            city: true,
            state: true,
            pincode: true,
            website: true,
            status: true
        }
    });

    return org;
}

// Update organisation settings
async function updateOrganisationSettings(organisationId, data) {
    const allowedFields = [
        'displayName', 'officialEmail', 'phone', 'address', 'city', 'state', 'pincode', 'website'
    ];

    const updateData = {};
    for (const field of allowedFields) {
        if (data[field] !== undefined) {
            updateData[field] = data[field];
        }
    }

    if (updateData.officialEmail) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(updateData.officialEmail)) {
            throw createError("Invalid official email", 400);
        }
    }

    const org = await prisma.organisation.update({
        where: { id: organisationId },
        data: updateData,
        select: {
            id: true,
            legalName: true,
            displayName: true,
            officialEmail: true,
            phone: true,
            address: true,
            city: true,
            state: true,
            pincode: true,
            website: true,
            status: true
        }
    });

    return org;
}

// Invite user to organisation
async function inviteUser(organisationId, email, role, invitedByUserId) {
    const ALLOWED_ROLES = [
        "FINANCE_OFFICER",
        "FIELD_WORKER",
        "SUPERVISOR",
        "INDEPENDENT_VERIFIER",
        "AUDITOR"
    ];

    if (!ALLOWED_ROLES.includes(role)) {
        throw createError("Invalid role for invitation", 400);
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
        where: { email }
    });

    if (existingUser) {
        if (existingUser.organisationId === organisationId) {
            throw createError("User is already a member of this organisation", 400);
        }
        throw createError("User already exists with this email", 400);
    }

    // Create invitation token
    const jwt = require('jsonwebtoken');
    const invitationToken = jwt.sign(
        { email, organisationId, role, type: 'org_invitation' },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
    );

    // TODO: Send email with invitation link
    console.log(`Invitation for ${email}: ${invitationToken}`);

    return { invitationToken, message: "Invitation sent successfully" };
}

// Accept organisation invitation
async function acceptInvitation(token) {
    const jwt = require('jsonwebtoken');
    let decoded;
    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
        throw createError("Invalid or expired invitation token", 400);
    }

    if (decoded.type !== 'org_invitation') {
        throw createError("Invalid invitation token", 400);
    }

    const { email, organisationId, role } = decoded;

    // Check if user already exists
    let user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
        // Create user with temporary password (they should change it)
        const bcrypt = require('bcrypt');
        const tempPassword = Math.random().toString(36).slice(-12);
        const hash = await bcrypt.hash(tempPassword, 10);

        user = await prisma.user.create({
            data: {
                username: email.split('@')[0] + '_' + Date.now().toString(36),
                email,
                passwordHash: hash,
                role: 'USER',
                organisationId,
                organisationRole: role,
                organisationMembershipStatus: 'ACTIVE'
            }
        });
    } else {
        if (user.organisationId) {
            throw createError("User already belongs to an organisation", 400);
        }
        user = await prisma.user.update({
            where: { id: user.id },
            data: {
                organisationId,
                organisationRole: role,
                organisationMembershipStatus: 'ACTIVE'
            }
        });
    }

    return {
        user: {
            id: user.id,
            username: user.username,
            email: user.email,
            organisationRole: user.organisationRole,
            organisationMembershipStatus: user.organisationMembershipStatus
        }
    };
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

    });
}

module.exports = {
    registerOrganisation,
    getOrganisationById,
    listOrganisations,
    updateOrganisation,
    deleteOrganisation,
    getOrganisationMembers,
    updateMemberRole,
    removeMember,
    getOrganisationSettings,
    updateOrganisationSettings,
    inviteUser,
    acceptInvitation,
    createError
};