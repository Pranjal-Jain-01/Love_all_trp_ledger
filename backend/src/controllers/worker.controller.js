const prisma = require("../database/prisma");


async function viewAssignedProgrammes(req, res) {
    try {
        // 1. Get logged-in field worker ID
        const userId = req.user.id;

        // 2. Check whether user is a Field Worker
        const memberships =
            await prisma.organisationMembership.findMany({
                where: {
                    userId,
                    role: "FIELD_WORKER",
                    isActive: true
                },
                select: {
                    organisationId: true
                }
            });

        if (memberships.length === 0) {
            return res.status(403).json({
                message: "Only Field Workers can view assigned programmes"
            });
        }

        const organisationIds = memberships.map(
            membership => membership.organisationId
        );

        // 3. Fetch programmes assigned to the Field Worker
        const assignments =
            await prisma.programmeAssignment.findMany({
                where: {
                    userId,
                    isActive: true,
                    programme: {
                        is: {
                            organisationId: {
                                in: organisationIds
                            },
                            status: { not: "ARCHIVED" }
                        }
                    }
                },
                select: {
                    id: true,
                    assignedAt: true,
                    role: true,

                    programme: {
                        select: {
                            id: true,
                            name: true,
                            description: true,
                            status: true,
                            startDate: true,
                            endDate: true,
                            location: true,
                            targetAudience: true
                        }
                    }
                },
                orderBy: {
                    assignedAt: "desc"
                }
            });

        // 4. Check whether programmes are assigned
        if (assignments.length === 0) {
            return res.status(200).json({
                message: "No programmes assigned yet",
                totalProgrammes: 0,
                programmes: []
            });
        }

        // 5. Return assigned programmes
        return res.status(200).json({
            message: "Assigned programmes fetched successfully",
            totalProgrammes: assignments.length,
            programmes: assignments
        });

    } catch (error) {
        console.error("View Assigned Programmes Error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}


async function viewJobDetails(req, res) {
    try {
        // 1. Get logged-in Field Worker ID
        const userId = req.user.id;

        // 2. Get programme ID and job code
        const { programmeId, jobCode } = req.params;

        // 3. Check whether programme is assigned to Field Worker
        const assignment = await prisma.programmeAssignment.findFirst({
            where: {
                userId,
                programmeId,
                isActive: true
            },
            select: {
                id: true,
                programme: {
                    select: {
                        organisationId: true
                    }
                }
            }
        });

        if (!assignment) {
            return res.status(403).json({
                message: "You are not assigned to this programme"
            });
        }

        // 4. Fetch job details
        const job = await prisma.activityEvent.findFirst({
            where: {
                jobCode,
                programmeId,
                organisationId: assignment.programme.organisationId
            },
            select: {
                id: true,
                jobCode: true,
                activityKind: true,
                occurredAt: true,
                quantity: true,
                quantityUnit: true,
                description: true,
                locationGeneralised: true,
                impactState: true,
                independentReviewRequired: true,
                submittedAt: true,
                createdAt: true,

                programme: {
                    select: {
                        id: true,
                        name: true,
                        programmeCode: true
                    }
                }
            }
        });

        // 5. Check whether job exists
        if (!job) {
            return res.status(404).json({
                message: "Job details not found"
            });
        }

        // 6. Return job details
        return res.status(200).json({
            message: "Job details fetched successfully",
            job
        });

    } catch (error) {
        console.error("View Job Details Error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}

module.exports = {
    viewAssignedProgrammes
    ,viewJobDetails
};