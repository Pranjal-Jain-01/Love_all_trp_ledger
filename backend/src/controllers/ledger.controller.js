const ledgerService = require("../services/ledger.service");

async function listLedgerAccounts(req, res) {
  try {
    const filters = {
      organisationId: req.query.organisationId || req.user.organisationId,
      type: req.query.type,
      isActive: req.query.isActive === "true" ? true : req.query.isActive === "false" ? false : undefined,
      parentId: req.query.parentId,
    };
    const pagination = { page: parseInt(req.query.page) || 1, limit: parseInt(req.query.limit) || 50 };

    const result = await ledgerService.listLedgerAccounts(filters, pagination);
    res.json({ success: true, message: "Ledger accounts fetched successfully", ...result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function getLedgerAccountById(req, res) {
  try {
    const account = await ledgerService.getLedgerAccountById(req.params.id);
    if (!account) {
      return res.status(404).json({ success: false, message: "Ledger account not found" });
    }
    res.json({ success: true, message: "Ledger account fetched successfully", data: account });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function createLedgerAccount(req, res) {
  try {
    const account = await ledgerService.createLedgerAccount({
      ...req.body,
      organisationId: req.body.organisationId || req.user.organisationId,
    });
    res.status(201).json({ success: true, message: "Ledger account created successfully", data: account });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function updateLedgerAccount(req, res) {
  try {
    const account = await ledgerService.updateLedgerAccount(req.params.id, req.body);
    res.json({ success: true, message: "Ledger account updated successfully", data: account });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function deleteLedgerAccount(req, res) {
  try {
    await ledgerService.deleteLedgerAccount(req.params.id);
    res.json({ success: true, message: "Ledger account deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function listLedgerEntries(req, res) {
  try {
    const filters = {
      organisationId: req.query.organisationId || req.user.organisationId,
      accountId: req.query.accountId,
      entryType: req.query.entryType,
      isPosted: req.query.isPosted === "true" ? true : req.query.isPosted === "false" ? false : undefined,
      referenceType: req.query.referenceType,
      referenceId: req.query.referenceId,
      entryDateFrom: req.query.entryDateFrom,
      entryDateTo: req.query.entryDateTo,
    };
    const pagination = { page: parseInt(req.query.page) || 1, limit: parseInt(req.query.limit) || 50 };

    const result = await ledgerService.listLedgerEntries(filters, pagination);
    res.json({ success: true, message: "Ledger entries fetched successfully", ...result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function getLedgerEntryById(req, res) {
  try {
    const entry = await ledgerService.getLedgerEntryById(req.params.id);
    if (!entry) {
      return res.status(404).json({ success: false, message: "Ledger entry not found" });
    }
    res.json({ success: true, message: "Ledger entry fetched successfully", data: entry });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function createLedgerEntry(req, res) {
  try {
    const entry = await ledgerService.createLedgerEntry({
      ...req.body,
      organisationId: req.body.organisationId || req.user.organisationId,
    });
    res.status(201).json({ success: true, message: "Ledger entry created successfully", data: entry });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function updateLedgerEntry(req, res) {
  try {
    const entry = await ledgerService.updateLedgerEntry(req.params.id, req.body);
    res.json({ success: true, message: "Ledger entry updated successfully", data: entry });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function deleteLedgerEntry(req, res) {
  try {
    await ledgerService.deleteLedgerEntry(req.params.id);
    res.json({ success: true, message: "Ledger entry deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function postLedgerEntry(req, res) {
  try {
    const entry = await ledgerService.postLedgerEntry(req.params.id);
    res.json({ success: true, message: "Ledger entry posted successfully", data: entry });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function getSummary(req, res) {
  try {
    const filters = {
      organisationId: req.query.organisationId || req.user.organisationId,
      entryDateFrom: req.query.entryDateFrom,
      entryDateTo: req.query.entryDateTo,
    };
    const summary = await ledgerService.getLedgerSummary(filters);
    res.json({ success: true, message: "Ledger summary fetched successfully", data: summary });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function getTrialBalance(req, res) {
  try {
    const filters = {
      organisationId: req.query.organisationId || req.user.organisationId,
      asOfDate: req.query.asOfDate,
    };
    const trialBalance = await ledgerService.getTrialBalance(filters);
    res.json({ success: true, message: "Trial balance fetched successfully", data: trialBalance });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

module.exports = {
  listLedgerAccounts,
  getLedgerAccountById,
  createLedgerAccount,
  updateLedgerAccount,
  deleteLedgerAccount,
  listLedgerEntries,
  getLedgerEntryById,
  createLedgerEntry,
  updateLedgerEntry,
  deleteLedgerEntry,
  postLedgerEntry,
  getSummary,
  getTrialBalance,
};