const express = require("express");
const { authenticate } = require("../middleware/auth.middleware");
const { requireRole } = require("../middleware/role.middleware");
const { createTransfer } = require("../controllers/transfer.controller");


const router = express.Router();

router.post(
  "/create-transfer",
  authenticate,
  requireRole("ORG_ADMIN"),
  createTransfer
);


module.exports = router;

