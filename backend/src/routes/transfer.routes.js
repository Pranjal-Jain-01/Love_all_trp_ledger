const express = require("express");
const { authenticate } = require("../middleware/auth.middleware");
const { requireRole } = require("../middleware/role.middleware");
const { createTransfer } = require("../controllers/transfer.controller");


const router = express.Router();

function requireActiveOrganisationAdmin(req, res, next) {
  const user = req.user;
  if (user?.organisationRole !== "ORG_ADMIN" ||
      user.organisationMembershipStatus !== "ACTIVE" ||
      typeof user.organisationId !== "string" || !user.organisationId) {
    return res.status(403).json({
      success: false,
      message: "An active organisation administrator is required",
    });
  }
  return next();
}

router.post(
  "/create-transfer",
  authenticate,
  requireRole("ORG_ADMIN"),
  requireActiveOrganisationAdmin,
  createTransfer
);


module.exports = router;

