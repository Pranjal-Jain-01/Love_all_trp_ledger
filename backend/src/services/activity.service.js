const prisma = require("../database/prisma");

const UUID_REGEX = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;

class ActivityService {
  // List activities with filters and pagination
  async listActivities(organisationId, params = {}) {
    const { page = 1, limit = 10, status, programmeId, userId, activityKind, startDate, endDate, search } = params;
    const skip = (page - 1) * limit;
    const take = parseInt(limit);

    const where = {
      organisationId,
      ...(status && { impactState: status }),
      ...(programmeId && UUID_REGEX.test(programmeId) && { programmeId }),
      ...(userId && UUID_REGEX.test(userId) && { submittedById: userId }),
      ...(activityKind && { activityKind }),
      ...((startDate || endDate) && {
        occurredAt: {
          ...(startDate && { gte: new Date(startDate) }),
          ...(endDate && { lte: new Date(endDate) }),
        },
      }),
      ...(search && {
        OR: [
          { jobCode: { contains: search, mode: "insensitive" } },
          { description: { contains: search, mode: "insensitive" } },
          { locationGeneralised: { contains: search, mode: "insensitive" } },
        ],
      }),
    };

    const [activities, total] = await Promise.all([
      prisma.activityEvent.findMany({
        where,
        skip,
        take,
        orderBy: { occurredAt: "desc" },
        include: {
          programme: {
            select: { id: true, name: true },
          },
          submittedBy: {
            select: { id: true, username: true, email: true },
          },
          _count: {
            select: { evidenceFiles: true, attestations: true },
          },
        },
      }),
      prisma.activityEvent.count({ where }),
    ]);

    return {
      data: activities,
      pagination: {
        page: parseInt(page),
        limit: take,
        total,
        totalPages: Math.ceil(total / take),
      },
    };
  }

  // Get activity by ID
  async getActivityById(activityId) {
    const activity = await prisma.activityEvent.findUnique({
      where: { id: activityId },
      include: {
        programme: {
          select: { id: true, name: true, organisationId: true },
        },
        submittedBy: {
          select: { id: true, username: true, email: true },
        },
        evidenceFiles: {
          select: {
            id: true,
            evidenceKind: true,
            filePath: true,
            mimeType: true,
            fileSizeBytes: true,
            sha256Hex: true,
            uploadedAt: true,
            capturedAt: true,
            malwareScanStatus: true,
          },
        },
        attestations: {
          select: {
            id: true,
            level: true,
            decision: true,
            reviewerId: true,
            decisionReason: true,
            evidenceReviewed: true,
            createdAt: true,
            reviewer: {
              select: { id: true, username: true, email: true },
            },
          },
        },
      },
    });

    if (!activity) {
      throw new Error("Activity not found");
    }

    return activity;
  }

  // Create activity (for ORG_ADMIN)
  async createActivity(organisationId, userId, data) {
    const {
      programmeId,
      jobCode,
      activityKind,
      occurredAt,
      quantity,
      quantityUnit,
      description,
      locationGeneralised,
    } = data;

    // Verify organisation exists
    const organisation = await prisma.organisation.findUnique({
      where: { id: organisationId },
    });

    if (!organisation) {
      throw new Error("Organisation not found");
    }

    // Verify programme exists and belongs to organisation
    const programme = await prisma.programme.findFirst({
      where: {
        id: programmeId,
        organisationId,
      },
    });

    if (!programme) {
      throw new Error("Programme not found or does not belong to organisation");
    }

    // Verify user is ORG_ADMIN of this organisation
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { organisationId: true, organisationRole: true, organisationMembershipStatus: true },
    });

    if (!user || user.organisationId !== organisationId || user.organisationRole !== "ORG_ADMIN" || user.organisationMembershipStatus !== "ACTIVE") {
      throw new Error("Only organisation admins can create activities");
    }

    // Validate activity date
    const activityDate = new Date(occurredAt);
    if (isNaN(activityDate.getTime())) {
      throw new Error("Invalid activity date");
    }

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
        impactState: "NOT_SUBMITTED",
        isSimulated: false,
      },
    });

    return activity;
  }

  // Record activity (for FIELD_WORKER)
  async recordActivity(userId, programmeId, data) {
    const {
      jobCode,
      activityKind,
      occurredAt,
      quantity,
      quantityUnit,
      description,
      locationGeneralised,
      independentReviewRequired,
    } = data;

    // Verify user assignment to programme
    const assignment = await prisma.programmeAssignment.findFirst({
      where: {
        userId,
        programmeId,
        isActive: true,
      },
      include: {
        programme: {
          select: { id: true, organisationId: true, status: true },
        },
      },
    });

    if (!assignment || assignment.programme.status === "ARCHIVED") {
      throw new Error("You are not assigned to this programme");
    }

    // Verify organisation membership - check User fields
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { organisationId: true, organisationRole: true, organisationMembershipStatus: true },
    });

    if (!user || user.organisationId !== assignment.programme.organisationId || user.organisationRole !== "FIELD_WORKER" || user.organisationMembershipStatus !== "ACTIVE") {
      throw new Error("Only field workers can record activities");
    }

    // Validate activity type
    const allowedTypes = [
      "MEAL_DISTRIBUTION",
      "EDUCATION",
      "HEALTHCARE",
      "BIO_DIVERSITY",
      "OTHER",
    ];

    if (!allowedTypes.includes(activityKind)) {
      throw new Error("Invalid activity type");
    }

    // Validate activity date
    const activityDate = new Date(occurredAt);
    if (isNaN(activityDate.getTime())) {
      throw new Error("Invalid activity date");
    }

    // Validate quantity
    if (quantity !== undefined && quantity !== null) {
      const qty = Number(quantity);
      if (!Number.isFinite(qty) || qty <= 0) {
        throw new Error("Quantity must be a positive number");
      }
    }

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
        independentReviewRequired: independentReviewRequired ?? false,
        isSimulated: false,
      },
    });

    return activity;
  }

  // Update activity
  async updateActivity(activityId, userId, data) {
    const activity = await prisma.activityEvent.findUnique({
      where: { id: activityId },
    });

    if (!activity) {
      throw new Error("Activity not found");
    }

    // Only allow update if activity is NOT_SUBMITTED or CHANGES_REQUESTED
    if (!["NOT_SUBMITTED", "CHANGES_REQUESTED"].includes(activity.impactState)) {
      throw new Error("Cannot update activity in current status");
    }

    // Only the submitter can update
    if (activity.submittedById !== userId) {
      throw new Error("Only the submitter can update this activity");
    }

    const updateData = {
      ...(data.jobCode && { jobCode: data.jobCode.trim() }),
      ...(data.activityKind && { activityKind: data.activityKind }),
      ...(data.occurredAt && { occurredAt: new Date(data.occurredAt) }),
      ...(data.quantity !== undefined && { quantity: data.quantity ?? null }),
      ...(data.quantityUnit !== undefined && { quantityUnit: data.quantityUnit }),
      ...(data.description && { description: data.description.trim() }),
      ...(data.locationGeneralised !== undefined && { locationGeneralised: data.locationGeneralised }),
      ...(data.independentReviewRequired !== undefined && { independentReviewRequired: data.independentReviewRequired }),
    };

    const updated = await prisma.activityEvent.update({
      where: { id: activityId },
      data: updateData,
    });

    return updated;
  }

  // Delete activity
  async deleteActivity(activityId, userId) {
    const activity = await prisma.activityEvent.findUnique({
      where: { id: activityId },
    });

    if (!activity) {
      throw new Error("Activity not found");
    }

    // Only allow delete if activity is NOT_SUBMITTED
    if (activity.impactState !== "NOT_SUBMITTED") {
      throw new Error("Cannot delete activity in current status");
    }

    // Only the submitter or org admin can delete
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { organisationId: true, organisationRole: true, organisationMembershipStatus: true },
    });

    const isOrgAdmin = user && user.organisationId === activity.organisationId && user.organisationRole === "ORG_ADMIN" && user.organisationMembershipStatus === "ACTIVE";

    if (activity.submittedById !== userId && !isOrgAdmin) {
      throw new Error("Only the submitter or organisation admin can delete this activity");
    }

    await prisma.activityEvent.delete({
      where: { id: activityId },
    });

    return { message: "Activity deleted successfully" };
  }

  // Submit activity for review
  async submitForReview(activityId, userId) {
    const activity = await prisma.activityEvent.findFirst({
      where: {
        id: activityId,
        submittedById: userId,
      },
    });

    if (!activity) {
      throw new Error("Activity not found");
    }

    // Check user membership - allow FIELD_WORKER or ORG_ADMIN (who created the activity)
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { organisationId: true, organisationRole: true, organisationMembershipStatus: true },
    });

    const isFieldWorker = user && user.organisationId === activity.organisationId && user.organisationRole === "FIELD_WORKER" && user.organisationMembershipStatus === "ACTIVE";
    const isOrgAdminOwner = user && user.organisationId === activity.organisationId && user.organisationRole === "ORG_ADMIN" && user.organisationMembershipStatus === "ACTIVE" && activity.submittedById === userId;

    if (!isFieldWorker && !isOrgAdminOwner) {
      throw new Error("Only the assigned field worker or the activity creator (org admin) can submit this activity");
    }

    // Check activity status
    if (!["NOT_SUBMITTED", "CHANGES_REQUESTED"].includes(activity.impactState)) {
      throw new Error("Activity cannot be submitted in its current status");
    }

    const updated = await prisma.activityEvent.update({
      where: { id: activityId },
      data: {
        impactState: "PENDING_REVIEW",
        submittedAt: new Date(),
      },
    });

    return updated;
  }

  // Get pending activities for supervisor
  async getPendingActivities(userId) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { organisationId: true, organisationRole: true, organisationMembershipStatus: true },
    });

    if (!user || user.organisationRole !== "SUPERVISOR" || user.organisationMembershipStatus !== "ACTIVE") {
      throw new Error("Only an active supervisor can view pending activities");
    }

    const organisationIds = [user.organisationId];

    const activities = await prisma.activityEvent.findMany({
      where: {
        organisationId: { in: organisationIds },
        impactState: "PENDING_REVIEW",
      },
      include: {
        programme: {
          select: { id: true, name: true },
        },
        submittedBy: {
          select: { id: true, username: true, email: true },
        },
      },
      orderBy: { submittedAt: "desc" },
    });

    return activities;
  }

  // Review evidence (supervisor)
  async reviewEvidence(activityId, userId, { decision, decisionReason }) {
    const allowedDecisions = ["APPROVE", "REJECT", "REQUEST_CHANGES"];
    if (!allowedDecisions.includes(decision)) {
      throw new Error("Invalid review decision");
    }

    if (["REJECT", "REQUEST_CHANGES"].includes(decision) && !decisionReason?.trim()) {
      throw new Error("Please provide a reason for this decision");
    }

    const activity = await prisma.activityEvent.findUnique({
      where: { id: activityId },
    });

    if (!activity) {
      throw new Error("Activity not found");
    }

    // Check supervisor membership
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { organisationId: true, organisationRole: true, organisationMembershipStatus: true },
    });

    if (!user || user.organisationId !== activity.organisationId || user.organisationRole !== "SUPERVISOR" || user.organisationMembershipStatus !== "ACTIVE") {
      throw new Error("Only the organisation's supervisor can review evidence");
    }

    // Prevent self-review
    if (activity.submittedById === userId) {
      throw new Error("You cannot review your own activity");
    }

    // Check activity status
    if (activity.impactState !== "PENDING_REVIEW") {
      throw new Error("Activity is not pending review");
    }

    // Fetch evidence
    const evidence = await prisma.evidenceFile.findMany({
      where: { activityId },
      select: { id: true, malwareScanStatus: true },
    });

    // Evidence required for approval
    if (decision === "APPROVE" && evidence.length === 0) {
      throw new Error("Cannot approve activity without evidence");
    }

    // Determine new status
    let impactState = activity.impactState;

    if (decision === "REJECT") {
      impactState = "REJECTED";
    } else if (decision === "REQUEST_CHANGES") {
      impactState = "CHANGES_REQUESTED";
    } else if (decision === "APPROVE" && !activity.independentReviewRequired) {
      impactState = "VERIFIED";
    }

    const result = await prisma.$transaction(async (tx) => {
      const attestation = await tx.attestation.create({
        data: {
          activityId,
          level: "SUPERVISOR_REVIEW",
          decision,
          reviewerId: userId,
          decisionReason: decisionReason || null,
          evidenceReviewed: evidence.map((item) => item.id),
        },
      });

      const updatedActivity =
        impactState !== activity.impactState
          ? await tx.activityEvent.update({
              where: { id: activityId },
              data: { impactState },
            })
          : activity;

      return { attestation, updatedActivity };
    });

    return result;
  }

  // Review activity (supervisor - full review)
  async reviewActivity(activityId, userId, { decision, decisionReason }) {
    const allowedDecisions = ["APPROVE", "REJECT", "REQUEST_CHANGES"];
    if (!allowedDecisions.includes(decision)) {
      throw new Error("Invalid decision. Choose APPROVE, REJECT or REQUEST_CHANGES");
    }

    if (["REJECT", "REQUEST_CHANGES"].includes(decision) && !decisionReason?.trim()) {
      throw new Error("Please provide a reason for this decision");
    }

    const activity = await prisma.activityEvent.findUnique({
      where: { id: activityId },
    });

    if (!activity) {
      throw new Error("Activity not found");
    }

    // Check supervisor membership
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { organisationId: true, organisationRole: true, organisationMembershipStatus: true },
    });

    if (!user || user.organisationId !== activity.organisationId || user.organisationRole !== "SUPERVISOR" || user.organisationMembershipStatus !== "ACTIVE") {
      throw new Error("Only the assigned organisation's supervisor can review activities");
    }

    // Prevent self-approval
    if (activity.submittedById === userId) {
      throw new Error("You cannot review your own activity");
    }

    // Check activity status
    if (activity.impactState !== "PENDING_REVIEW") {
      throw new Error("Activity is not pending review");
    }

    // Fetch evidence
    const evidence = await prisma.evidenceFile.findMany({
      where: { activityId },
    });

    // Validate evidence before approval
    if (decision === "APPROVE") {
      if (evidence.length === 0) {
        throw new Error("Cannot approve activity without evidence");
      }

      const allEvidenceClean = evidence.every((item) => item.malwareScanStatus === "CLEAN");
      if (!allEvidenceClean) {
        throw new Error("All evidence must pass security scanning before approval");
      }
    }

    // Determine new status
    let impactState;
    if (decision === "APPROVE") {
      impactState = activity.independentReviewRequired ? "PENDING_REVIEW" : "VERIFIED";
    } else if (decision === "REJECT") {
      impactState = "REJECTED";
    } else {
      impactState = "CHANGES_REQUESTED";
    }

    const result = await prisma.$transaction(async (tx) => {
      const review = await tx.attestation.create({
        data: {
          activityId,
          level: "SUPERVISOR_REVIEW",
          decision,
          reviewerId: userId,
          decisionReason: decisionReason || null,
          evidenceReviewed: evidence.map((item) => item.id),
        },
      });

      const updatedActivity =
        impactState !== activity.impactState
          ? await tx.activityEvent.update({
              where: { id: activityId },
              data: { impactState },
            })
          : activity;

      return { review, updatedActivity };
    });

    return result;
  }

  // Get activity feed (for dashboard)
  async getActivityFeed(organisationId, params = {}) {
    const { page = 1, limit = 20 } = params;
    const skip = (page - 1) * limit;
    const take = parseInt(limit);

    const where = { organisationId };

    const [activities, total] = await Promise.all([
      prisma.activityEvent.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: "desc" },
        include: {
          programme: { select: { id: true, name: true } },
          submittedBy: { select: { id: true, username: true } },
          _count: { select: { evidenceFiles: true } },
        },
      }),
      prisma.activityEvent.count({ where }),
    ]);

    return {
      data: activities,
      pagination: { page: parseInt(page), limit: take, total, totalPages: Math.ceil(total / take) },
    };
  }

  // Get user activities
  async getUserActivities(userId, organisationId, params = {}) {
    const { page = 1, limit = 10, status } = params;
    const skip = (page - 1) * limit;
    const take = parseInt(limit);

    const where = { submittedById: userId };
    if (organisationId) where.organisationId = organisationId;
    if (status) where.impactState = status;

    const [activities, total] = await Promise.all([
      prisma.activityEvent.findMany({
        where,
        skip,
        take,
        orderBy: { occurredAt: "desc" },
        include: {
          programme: { select: { id: true, name: true } },
        },
      }),
      prisma.activityEvent.count({ where }),
    ]);

    return {
      data: activities,
      pagination: { page: parseInt(page), limit: take, total, totalPages: Math.ceil(total / take) },
    };
  }

  // Get organisation activities
  async getOrganisationActivities(organisationId, params = {}) {
    return this.listActivities(organisationId, params);
  }

  // Bulk create activities
  async bulkCreateActivities(userId, organisationId, activities) {
    // Verify user is ORG_ADMIN
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { organisationId: true, organisationRole: true, organisationMembershipStatus: true },
    });

    if (!user || user.organisationId !== organisationId || user.organisationRole !== "ORG_ADMIN" || user.organisationMembershipStatus !== "ACTIVE") {
      throw new Error("Only organisation admins can bulk create activities");
    }

    // Validate all activities
    for (const activity of activities) {
      if (!activity.programmeId || !activity.jobCode || !activity.activityKind || !activity.occurredAt || !activity.description) {
        throw new Error("All activities must have programmeId, jobCode, activityKind, occurredAt, and description");
      }
    }

    // Create activities in transaction
    const created = await prisma.$transaction(async (tx) => {
      const results = [];
      for (const activity of activities) {
        const programme = await tx.programme.findFirst({
          where: { id: activity.programmeId, organisationId },
        });
        if (!programme) {
          throw new Error(`Programme ${activity.programmeId} not found`);
        }

        const created = await tx.activityEvent.create({
          data: {
            organisationId,
            programmeId: activity.programmeId,
            jobCode: activity.jobCode.trim(),
            activityKind: activity.activityKind,
            occurredAt: new Date(activity.occurredAt),
            quantity: activity.quantity ?? null,
            quantityUnit: activity.quantityUnit ?? null,
            description: activity.description.trim(),
            locationGeneralised: activity.locationGeneralised ?? null,
            submittedById: userId,
            impactState: "NOT_SUBMITTED",
            isSimulated: false,
          },
        });
        results.push(created);
      }
      return results;
    });

    return created;
  }
}

module.exports = new ActivityService();
