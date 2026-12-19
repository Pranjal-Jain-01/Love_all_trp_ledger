const express = require("express");
const router = express.Router();
const { authenticate } = require("../middleware/auth.middleware");
const { requireRole } = require("../middleware/role.middleware");
const requireOrgAdmin = requireRole("ORG_ADMIN");
const ledgerController = require("../controllers/ledger.controller");

router.use(authenticate);

// Ledger Accounts
router.get("/accounts", requireOrgAdmin, ledgerController.listLedgerAccounts);
router.post("/accounts", requireOrgAdmin, ledgerController.createLedgerAccount);
router.get("/accounts/:id", requireOrgAdmin, ledgerController.getLedgerAccountById);
router.put("/accounts/:id", requireOrgAdmin, ledgerController.updateLedgerAccount);
router.delete("/accounts/:id", requireOrgAdmin, ledgerController.deleteLedgerAccount);

// Ledger Entries
router.get("/entries", requireOrgAdmin, ledgerController.listLedgerEntries);
router.post("/entries", requireOrgAdmin, ledgerController.createLedgerEntry);
router.get("/entries/:id", requireOrgAdmin, ledgerController.getLedgerEntryById);
router.put("/entries/:id", requireOrgAdmin, ledgerController.updateLedgerEntry);
router.delete("/entries/:id", requireOrgAdmin, ledgerController.deleteLedgerEntry);
router.post("/entries/:id/post", requireOrgAdmin, ledgerController.postLedgerEntry);

// Reports
router.get("/summary", requireOrgAdmin, ledgerController.getSummary);
router.get("/trial-balance", requireOrgAdmin, ledgerController.getTrialBalance);

module.exports = router;