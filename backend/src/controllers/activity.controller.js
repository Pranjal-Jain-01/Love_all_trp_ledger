const activityService = require("../services/activity.service");

// RESTful endpoints

// GET /activities - List activities with filters
async function listActivities(req, res) {
  try {
    const organisationId = req.user.organisationId;

    if (!organisationId) {
      return res.status(400).json({
        success: false,
        message: "User not associated with an organisation",
      });
    }

    const result = await activityService.listActivities(organisationId, req.query);

    res.json({
      success: true,
      message: "Activities fetched successfully",
      ...result,
    });
  } catch (error) {
    console.error("List activities error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch activities",
    });
  }
}

// GET /activities/:id - Get activity by ID
async function getActivityById(req, res) {
  try {
    const { id } = req.params;
    const organisationId = req.user.organisationId;

    const activity = await activityService.getActivityById(id);

    // Check if activity belongs to user's organisation
    if (activity.organisationId !== organisationId && req.user.role !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    res.json({
      success: true,
      message: "Activity fetched successfully",
      data: activity,
    });
  } catch (error) {
    console.error("Get activity error:", error);
    res.status(error.message === "Activity not found" ? 404 : 500).json({
      success: false,
      message: error.message || "Failed to fetch activity",
    });
  }
}

// POST /activities - Create activity (for ORG_ADMIN)
async function createActivity(req, res) {
  try {
    const organisationId = req.user.organisationId;
    const userId = req.user.id;

    if (!organisationId) {
      return res.status(400).json({
        success: false,
        message: "User not associated with an organisation",
      });
    }

    // Only ORG_ADMIN can create activities
    if (req.user.organisationRole !== "ORG_ADMIN" && req.user.role !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Only organisation admins can create activities",
      });
    }

    const activity = await activityService.createActivity(organisationId, userId, req.body);

    res.status(201).json({
      success: true,
      message: "Activity created successfully",
      data: activity,
    });
  } catch (error) {
    console.error("Create activity error:", error);
    res.status(error.code === "P2002" ? 409 : 400).json({
      success: false,
      message: error.message || "Failed to create activity",
    });
  }
}

// PUT /activities/:id - Update activity
async function updateActivity(req, res) {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const activity = await activityService.updateActivity(id, userId, req.body);

    res.json({
      success: true,
      message: "Activity updated successfully",
      data: activity,
    });
  } catch (error) {
    console.error("Update activity error:", error);
    res.status(error.message === "Activity not found" ? 404 : 400).json({
      success: false,
      message: error.message || "Failed to update activity",
    });
  }
}

// DELETE /activities/:id - Delete activity
async function deleteActivity(req, res) {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    await activityService.deleteActivity(id, userId);

    res.json({
      success: true,
      message: "Activity deleted successfully",
    });
  } catch (error) {
    console.error("Delete activity error:", error);
    res.status(error.message === "Activity not found" ? 404 : 400).json({
      success: false,
      message: error.message || "Failed to delete activity",
    });
  }
}

// POST /activities/:id/submit - Submit activity for review
async function submitForReview(req, res) {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const activity = await activityService.submitForReview(id, userId);

    res.json({
      success: true,
      message: "Activity submitted for review successfully",
      data: activity,
    });
  } catch (error) {
    console.error("Submit for review error:", error);
    res.status(error.message === "Activity not found" ? 404 : 400).json({
      success: false,
      message: error.message || "Failed to submit activity",
    });
  }
}

// GET /activities/feed - Activity feed
async function getFeed(req, res) {
  try {
    const organisationId = req.user.organisationId;

    if (!organisationId) {
      return res.status(400).json({
        success: false,
        message: "User not associated with an organisation",
      });
    }

    const result = await activityService.getActivityFeed(organisationId, req.query);

    res.json({
      success: true,
      message: "Activity feed fetched successfully",
      ...result,
    });
  } catch (error) {
    console.error("Get feed error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch activity feed",
    });
  }
}

// GET /activities/user/:userId - User activities
async function getUserActivities(req, res) {
  try {
    const { userId } = req.params;
    const organisationId = req.user.organisationId;

    const result = await activityService.getUserActivities(userId, organisationId, req.query);

    res.json({
      success: true,
      message: "User activities fetched successfully",
      ...result,
    });
  } catch (error) {
    console.error("Get user activities error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch user activities",
    });
  }
}

// GET /activities/organisation/:orgId - Organisation activities
async function getOrganisationActivities(req, res) {
  try {
    const { orgId } = req.params;
    const userOrganisationId = req.user.organisationId;

    // Check access
    if (orgId !== userOrganisationId && req.user.role !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const result = await activityService.getOrganisationActivities(orgId, req.query);

    res.json({
      success: true,
      message: "Organisation activities fetched successfully",
      ...result,
    });
  } catch (error) {
    console.error("Get organisation activities error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch organisation activities",
    });
  }
}

// POST /activities/bulk - Bulk create activities
async function bulkCreate(req, res) {
  try {
    const organisationId = req.user.organisationId;
    const userId = req.user.id;

    if (!organisationId) {
      return res.status(400).json({
        success: false,
        message: "User not associated with an organisation",
      });
    }

    // Only ORG_ADMIN can bulk create
    if (req.user.organisationRole !== "ORG_ADMIN" && req.user.role !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Only organisation admins can bulk create activities",
      });
    }

    const { activities } = req.body;

    if (!activities || !Array.isArray(activities)) {
      return res.status(400).json({
        success: false,
        message: "Activities array is required",
      });
    }

    const created = await activityService.bulkCreateActivities(userId, organisationId, activities);

    res.status(201).json({
      success: true,
      message: `${created.length} activities created successfully`,
      data: created,
    });
  } catch (error) {
    console.error("Bulk create error:", error);
    res.status(400).json({
      success: false,
      message: error.message || "Failed to bulk create activities",
    });
  }
}

// Existing action-based endpoints (backward compatibility)

// POST /activities/createActivity - Create activity (ORG_ADMIN)
async function createActivityAction(req, res) {
  try {
    const userId = req.user.id;
    const organisationId = req.user.organisationId;

    if (!organisationId) {
      return res.status(400).json({
        success: false,
        message: "User not associated with an organisation",
      });
    }

    const {
      programmeId,
      jobCode,
      activityKind,
      occurredAt,
      quantity,
      quantityUnit,
      description,
      locationGeneralised,
    } = req.body;

    if (!programmeId || !jobCode || !activityKind || !occurredAt || !description) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields",
      });
    }

    const activity = await activityService.createActivity(organisationId, userId, req.body);

    res.status(201).json({
      success: true,
      message: "Activity created successfully",
      data: activity,
    });
  } catch (error) {
    console.error("Create activity error:", error);
    res.status(error.code === "P2002" ? 409 : 400).json({
      success: false,
      message: error.message || "Failed to create activity",
    });
  }
}

// POST /activities/recordActivity - Record activity (FIELD_WORKER)
async function recordActivity(req, res) {
  try {
    const userId = req.user.id;
    const { programmeId } = req.body;

    if (!programmeId) {
      return res.status(400).json({
        success: false,
        message: "programmeId is required",
      });
    }

    // Validate activity type
    const allowedTypes = [
      "MEAL_DISTRIBUTION",
      "EDUCATION",
      "HEALTHCARE",
      "BIO_DIVERSITY",
      "OTHER",
    ];

    if (!allowedTypes.includes(req.body.activityKind)) {
      return res.status(400).json({
        success: false,
        message: "Invalid activity type",
      });
    }

    const activity = await activityService.recordActivity(userId, programmeId, req.body);

    res.status(201).json({
      success: true,
      message: "Activity recorded and submitted for review",
      data: activity,
    });
  } catch (error) {
    console.error("Record activity error:", error);
    res.status(error.code === "P2002" ? 409 : 400).json({
      success: false,
      message: error.message || "Failed to record activity",
    });
  }
}

// POST /activities/submitActivityForReview - Submit for review
async function submitActivityForReview(req, res) {
  try {
    const userId = req.user.id;
    const { activityId } = req.params;

    const activity = await activityService.submitForReview(activityId, userId);

    res.json({
      success: true,
      message: "Activity submitted for review successfully",
      data: activity,
    });
  } catch (error) {
    console.error("Submit for review error:", error);
    res.status(error.message === "Activity not found" ? 404 : 400).json({
      success: false,
      message: error.message || "Failed to submit activity",
    });
  }
}

// POST /activities/viewPendingActivities - View pending activities (SUPERVISOR)
async function viewPendingActivities(req, res) {
  try {
    const userId = req.user.id;

    const activities = await activityService.getPendingActivities(userId);

    res.json({
      success: true,
      message: activities.length > 0 ? "Pending activities fetched successfully" : "No pending activities found",
      data: activities,
      totalPendingActivities: activities.length,
    });
  } catch (error) {
    console.error("View pending activities error:", error);
    res.status(403).json({
      success: false,
      message: error.message || "Failed to fetch pending activities",
    });
  }
}

// POST /activities/reviewEvidence - Review evidence (SUPERVISOR)
async function reviewEvidence(req, res) {
  try {
    const userId = req.user.id;
    const { activityId } = req.params;
    const { decision, decisionReason } = req.body;

    const result = await activityService.reviewEvidence(activityId, userId, { decision, decisionReason });

    const message =
      decision === "APPROVE" && result.updatedActivity.independentReviewRequired
        ? "Supervisor approval recorded. Independent review is still required."
        : "Evidence reviewed successfully";

    res.json({
      success: true,
      message,
      data: {
        decision,
        activityStatus: result.updatedActivity.impactState,
        review: result.attestation,
      },
    });
  } catch (error) {
    console.error("Review evidence error:", error);
    res.status(error.message === "Activity not found" ? 404 : 400).json({
      success: false,
      message: error.message || "Failed to review evidence",
    });
  }
}

// POST /activities/reviewActivity - Review activity (SUPERVISOR)
async function reviewActivity(req, res) {
  try {
    const userId = req.user.id;
    const { activityId } = req.params;
    const { decision, decisionReason } = req.body;

    const result = await activityService.reviewActivity(activityId, userId, { decision, decisionReason });

    const message =
      decision === "APPROVE" && result.updatedActivity.independentReviewRequired
        ? "Supervisor approved the activity. Independent review is still pending."
        : decision === "APPROVE"
        ? "Activity approved successfully"
        : decision === "REJECT"
        ? "Activity rejected successfully"
        : "Changes requested successfully";

    res.json({
      success: true,
      message,
      data: {
        decision,
        activityStatus: result.updatedActivity.impactState,
        review: result.review,
      },
    });
  } catch (error) {
    console.error("Review activity error:", error);
    res.status(error.message === "Activity not found" ? 404 : 400).json({
      success: false,
      message: error.message || "Failed to review activity",
    });
  }
}

module.exports = {
  // RESTful endpoints
  listActivities,
  getActivityById,
  createActivity,
  updateActivity,
  deleteActivity,
  submitForReview,
  getFeed,
  getUserActivities,
  getOrganisationActivities,
  bulkCreate,

  // Action-based endpoints (backward compatibility)
  createActivityAction,
  recordActivity,
  submitActivityForReview,
  viewPendingActivities,
  reviewEvidence,
  reviewActivity,
};