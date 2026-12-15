const jwt =require("jsonwebtoken");
const prisma = require("../database/prisma");



async function createActivity(req, res) {
    try {
        const userId = req.user.id;
        const organisationId = req.params.organisationId;

        const {
            programmeId,
            jobCode,
            activityKind,
            occurredAt,
            quantity,
            quantityUnit,
            description,
            locationGeneralised
        } = req.body;

        // 1. Check required fields
        if (
            !programmeId ||
            !jobCode ||
            !activityKind ||
            !occurredAt ||
            !description
        ) {
            return res.status(400).json({
                message: "Please fill all required fields"
            });
        }

        // 2. Check whether user is an NGO Admin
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
                message: "Only NGO Admin can create activities"
            });
        }

        // 3. Check whether programme exists
        const programme = await prisma.programme.findFirst({
            where: {
                id: programmeId,
                organisationId,
                isActive: true
            }
        });

        if (!programme) {
            return res.status(404).json({
                message: "Programme not found"
            });
        }

        // 4. Validate activity date
        const activityDate = new Date(occurredAt);

        if (Number.isNaN(activityDate.getTime())) {
            return res.status(400).json({
                message: "Invalid activity date"
            });
        }

        // 5. Create activity
        const activity = await prisma.activityEvent.create({
            data: {
                organisationId,
                programmeId,
                jobCode: jobCode.trim(),
                activityKind,
                occurredAt: activityDate,
                quantity: quantity ?? null,
                quantityUnit: quantityUnit ?? null,
                description: description.trim(),
                locationGeneralised: locationGeneralised ?? null,
                submittedById: userId,
                impactState: "NOT_SUBMITTED"
            }
        });

        // 6. Return response
        return res.status(201).json({
            message: "Activity created successfully",
            activity
        });

    } catch (error) {
        console.error("Create Activity Error:", error);

        if (error.code === "P2002") {
            return res.status(409).json({
                message: "Activity job code already exists"
            });
        }

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}


async function recordActivity(req, res) {
    try {
        // 1. Get logged-in Field Worker ID
        const userId = req.user.id;

        // 2. Get programme ID
        const { programmeId } = req.params;

        // 3. Get activity details
        const {
            jobCode,
            activityKind,
            occurredAt,
            quantity,
            quantityUnit,
            description,
            locationGeneralised,
            independentReviewRequired
        } = req.body;

        // 4. Validate required fields
        if (
            !programmeId ||
            !jobCode ||
            !activityKind ||
            !occurredAt ||
            !description
        ) {
            return res.status(400).json({
                message: "Please provide all required fields"
            });
        }

        // 5. Validate activity type
        const allowedTypes = [
            "MEAL_DISTRIBUTION",
            "EDUCATION",
            "HEALTHCARE",
            "BIO_DIVERSITY",
            "OTHER"
        ];

        if (!allowedTypes.includes(activityKind)) {
            return res.status(400).json({
                message: "Invalid activity type"
            });
        }

        // 6. Check activity date
        const activityDate = new Date(occurredAt);

        if (Number.isNaN(activityDate.getTime())) {
            return res.status(400).json({
                message: "Invalid activity date"
            });
        }

        // 7. Check Field Worker assignment
        const assignment = await prisma.programmeAssignment.findFirst({
            where: {
                userId,
                programmeId,
                isActive: true
            },
            select: {
                programme: {
                    select: {
                        id: true,
                        organisationId: true,
                        isActive: true
                    }
                }
            }
        });

        if (!assignment || !assignment.programme.isActive) {
            return res.status(403).json({
                message: "You are not assigned to this programme"
            });
        }

        // 8. Validate quantity
        if (
            quantity !== undefined &&
            quantity !== null &&
            (!Number.isFinite(Number(quantity)) || Number(quantity) <= 0)
        ) {
            return res.status(400).json({
                message: "Quantity must be a positive number"
            });
        }

        // 9. Record activity
        const activity = await prisma.activityEvent.create({
            data: {
                organisationId: assignment.programme.organisationId,
                programmeId,
                jobCode: jobCode.trim(),
                activityKind,
                occurredAt: activityDate,
                quantity: quantity ?? null,
                quantityUnit: quantityUnit ?? null,
                description: description.trim(),
                locationGeneralised: locationGeneralised ?? null,
                submittedById: userId,
                impactState: "PENDING_REVIEW",
                submittedAt: new Date(),
                independentReviewRequired:
                    independentReviewRequired ?? false
            }
        });

        // 10. Return success response
        return res.status(201).json({
            message: "Activity recorded and submitted for review",
            activity
        });

    } catch (error) {
        console.error("Record Activity Error:", error);

        if (error.code === "P2002") {
            return res.status(409).json({
                message: "Activity job code already exists"
            });
        }

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}


async function submitActivityForReview(req, res) {
    try {
        // 1. Get logged-in Field Worker ID
        const userId = req.user.id;

        // 2. Get activity ID
        const { activityId } = req.params;

        // 3. Find activity submitted by this Field Worker
        const activity = await prisma.activityEvent.findFirst({
            where: {
                id: activityId,
                submittedById: userId
            }
        });

        if (!activity) {
            return res.status(404).json({
                message: "Activity not found"
            });
        }

        // 4. Check Field Worker membership
        const membership =
            await prisma.organisationMembership.findFirst({
                where: {
                    userId,
                    organisationId: activity.organisationId,
                    role: "FIELD_WORKER",
                    isActive: true
                }
            });

        if (!membership) {
            return res.status(403).json({
                message: "Only the assigned Field Worker can submit this activity"
            });
        }

        // 5. Check activity status
        if (
            activity.impactState !== "NOT_SUBMITTED" &&
            activity.impactState !== "CHANGES_REQUESTED"
        ) {
            return res.status(400).json({
                message: "Activity cannot be submitted in its current status"
            });
        }

        // 6. Submit activity for review
        const updatedActivity = await prisma.activityEvent.update({
            where: {
                id: activityId
            },
            data: {
                impactState: "PENDING_REVIEW",
                submittedAt: new Date()
            }
        });

        // 7. Send response
        return res.status(200).json({
            message: "Activity submitted for review successfully",
            activity: updatedActivity
        });

    } catch (error) {
        console.error("Submit Activity Error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}


async function viewPendingActivities(req, res) {
    try {
        // 1. Get logged-in Supervisor ID
        const userId = req.user.id;

        // 2. Check Supervisor membership
        const memberships =
            await prisma.organisationMembership.findMany({
                where: {
                    userId,
                    role: "SUPERVISOR",
                    isActive: true
                },
                select: {
                    organisationId: true
                }
            });

        if (memberships.length === 0) {
            return res.status(403).json({
                message: "Only an active Supervisor can view pending activities"
            });
        }

        // 3. Get organisation IDs
        const organisationIds = memberships.map(
            membership => membership.organisationId
        );

        // 4. Fetch pending activities
        const activities = await prisma.activityEvent.findMany({
            where: {
                organisationId: {
                    in: organisationIds
                },
                impactState: "PENDING_REVIEW"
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
                submittedAt: true,

                programme: {
                    select: {
                        id: true,
                        name: true,
                        programmeCode: true
                    }
                },

                submittedBy: {
                    select: {
                        id: true,
                        displayName: true
                    }
                }
            },
            orderBy: {
                submittedAt: "desc"
            }
        });

        // 5. Return pending activities
        return res.status(200).json({
            message: activities.length > 0
                ? "Pending activities fetched successfully"
                : "No pending activities found",

            totalPendingActivities: activities.length,
            activities
        });

    } catch (error) {
        console.error("View Pending Activities Error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}



async function reviewEvidence(req, res) {
    try {
        // 1. Get logged-in Supervisor ID
        const userId = req.user.id;

        // 2. Get Activity ID and review details
        const { activityId } = req.params;
        const { decision, decisionReason } = req.body;

        // 3. Validate decision
        const allowedDecisions = [
            "APPROVE",
            "REJECT",
            "REQUEST_CHANGES"
        ];

        if (!allowedDecisions.includes(decision)) {
            return res.status(400).json({
                message: "Invalid review decision"
            });
        }

        if (
            ["REJECT", "REQUEST_CHANGES"].includes(decision) &&
            !decisionReason?.trim()
        ) {
            return res.status(400).json({
                message: "Please provide a reason for this decision"
            });
        }

        // 4. Find activity
        const activity = await prisma.activityEvent.findUnique({
            where: {
                id: activityId
            }
        });

        if (!activity) {
            return res.status(404).json({
                message: "Activity not found"
            });
        }

        // 5. Check Supervisor membership
        const supervisor =
            await prisma.organisationMembership.findFirst({
                where: {
                    userId,
                    organisationId: activity.organisationId,
                    role: "SUPERVISOR",
                    isActive: true
                }
            });

        if (!supervisor) {
            return res.status(403).json({
                message: "Only the organisation's Supervisor can review evidence"
            });
        }

        // 6. Prevent self-review
        if (activity.submittedById === userId) {
            return res.status(403).json({
                message: "You cannot review your own activity"
            });
        }

        // 7. Check activity status
        if (activity.impactState !== "PENDING_REVIEW") {
            return res.status(400).json({
                message: "Activity is not pending review"
            });
        }

        // 8. Fetch uploaded evidence
        const evidence = await prisma.evidenceFile.findMany({
            where: {
                activityId
            },
            select: {
                id: true,
                evidenceKind: true,
                sha256Hex: true,
                mimeType: true,
                fileSizeBytes: true,
                uploadedAt: true,
                capturedAt: true,
                malwareScanStatus: true
            }
        });

        // 9. Evidence is required for approval
        if (decision === "APPROVE" && evidence.length === 0) {
            return res.status(400).json({
                message: "Cannot approve activity without evidence"
            });
        }

        // 10. Determine activity status
        let impactState = activity.impactState;

        if (decision === "REJECT") {
            impactState = "REJECTED";
        } else if (decision === "REQUEST_CHANGES") {
            impactState = "CHANGES_REQUESTED";
        } else if (
            decision === "APPROVE" &&
            !activity.independentReviewRequired
        ) {
            impactState = "VERIFIED";
        }

        // 11. Record review and update activity
        const result = await prisma.$transaction(async (tx) => {

            const attestation = await tx.attestation.create({
                data: {
                    activityId,
                    level: "SUPERVISOR_REVIEW",
                    decision,
                    reviewerId: userId,
                    decisionReason: decisionReason || null,
                    evidenceReviewed: evidence.map(item => item.id)
                }
            });

            const updatedActivity =
                impactState !== activity.impactState
                    ? await tx.activityEvent.update({
                        where: {
                            id: activityId
                        },
                        data: {
                            impactState
                        }
                    })
                    : activity;

            return {
                attestation,
                updatedActivity
            };
        });

        // 12. Send response
        return res.status(200).json({
            message:
                decision === "APPROVE" &&
                activity.independentReviewRequired
                    ? "Supervisor approval recorded. Independent review is still required."
                    : "Evidence reviewed successfully",

            decision,
            activityStatus: result.updatedActivity.impactState,
            review: result.attestation
        });

    } catch (error) {
        console.error("Review Evidence Error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}


async function reviewActivity(req, res) {
    try {
        // 1. Get logged-in Supervisor ID
        const userId = req.user.id;

        // 2. Get Activity ID and decision
        const { activityId } = req.params;
        const { decision, decisionReason } = req.body;

        // 3. Validate decision
        const allowedDecisions = [
            "APPROVE",
            "REJECT",
            "REQUEST_CHANGES"
        ];

        if (!allowedDecisions.includes(decision)) {
            return res.status(400).json({
                message: "Invalid decision. Choose APPROVE, REJECT or REQUEST_CHANGES"
            });
        }

        if (
            ["REJECT", "REQUEST_CHANGES"].includes(decision) &&
            !decisionReason?.trim()
        ) {
            return res.status(400).json({
                message: "Please provide a reason for this decision"
            });
        }

        // 4. Find activity
        const activity = await prisma.activityEvent.findUnique({
            where: {
                id: activityId
            }
        });

        if (!activity) {
            return res.status(404).json({
                message: "Activity not found"
            });
        }

        // 5. Check Supervisor membership
        const supervisor =
            await prisma.organisationMembership.findFirst({
                where: {
                    userId,
                    organisationId: activity.organisationId,
                    role: "SUPERVISOR",
                    isActive: true
                }
            });

        if (!supervisor) {
            return res.status(403).json({
                message: "Only the assigned organisation's Supervisor can review activities"
            });
        }

        // 6. Prevent self-approval
        if (activity.submittedById === userId) {
            return res.status(403).json({
                message: "You cannot review your own activity"
            });
        }

        // 7. Check activity status
        if (activity.impactState !== "PENDING_REVIEW") {
            return res.status(400).json({
                message: "Activity is not pending review"
            });
        }

        // 8. Fetch evidence
        const evidence = await prisma.evidenceFile.findMany({
            where: {
                activityId
            }
        });

        // 9. Validate evidence before approval
        if (decision === "APPROVE") {
            if (evidence.length === 0) {
                return res.status(400).json({
                    message: "Cannot approve activity without evidence"
                });
            }

            const allEvidenceClean = evidence.every(
                item => item.malwareScanStatus === "CLEAN"
            );

            if (!allEvidenceClean) {
                return res.status(400).json({
                    message: "All evidence must pass security scanning before approval"
                });
            }
        }

        // 10. Determine activity status
        let impactState;

        if (decision === "APPROVE") {
            impactState = activity.independentReviewRequired
                ? "PENDING_REVIEW"
                : "VERIFIED";
        } else if (decision === "REJECT") {
            impactState = "REJECTED";
        } else {
            impactState = "CHANGES_REQUESTED";
        }

        // 11. Record decision and update activity
        const result = await prisma.$transaction(async (tx) => {

            const review = await tx.attestation.create({
                data: {
                    activityId,
                    level: "SUPERVISOR_REVIEW",
                    decision,
                    reviewerId: userId,
                    decisionReason: decisionReason || null,
                    evidenceReviewed: evidence.map(
                        item => item.id
                    )
                }
            });

            const updatedActivity =
                impactState !== activity.impactState
                    ? await tx.activityEvent.update({
                        where: {
                            id: activityId
                        },
                        data: {
                            impactState
                        }
                    })
                    : activity;

            return {
                review,
                updatedActivity
            };
        });

        // 12. Send response
        return res.status(200).json({
            message:
                decision === "APPROVE" &&
                activity.independentReviewRequired
                    ? "Supervisor approved the activity. Independent review is still pending."
                    : decision === "APPROVE"
                    ? "Activity approved successfully"
                    : decision === "REJECT"
                    ? "Activity rejected successfully"
                    : "Changes requested successfully",

            decision,
            activityStatus: result.updatedActivity.impactState,
            review: result.review
        });

    } catch (error) {
        console.error("Review Activity Error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}


module.exports={
    createActivity
    ,recordActivity
    ,submitActivityForReview
    ,viewPendingActivities
    ,reviewEvidence
    ,reviewActivity
};
