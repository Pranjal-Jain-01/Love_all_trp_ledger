const poolExpenseService = require("../services/poolExpense.service");

function sendError(res, error) {
  const status = Number.isInteger(error.statusCode) ? error.statusCode : 500;
  return res.status(status).json({
    success: false,
    message: status === 500 ? "Unable to process pool expense request" : error.message,
  });
}

async function createExpense(req, res) {
  try {
    const expense = await poolExpenseService.createExpense(req.body, req.user);
    return res.status(201).json({
      success: true,
      message: "Expense recorded as reported",
      data: expense,
    });
  } catch (error) {
    return sendError(res, error);
  }
}

async function listOrganisationExpenses(req, res) {
  try {
    const result = await poolExpenseService.listOrganisationExpenses(req.user, {
      page: req.query.page,
      limit: req.query.limit,
    });
    return res.json({
      success: true,
      message: "Organisation expenses fetched successfully",
      ...result,
    });
  } catch (error) {
    return sendError(res, error);
  }
}

async function getPublicTraceability(req, res) {
  try {
    const result = await poolExpenseService.getPublicTraceability(
      { organisationId: req.query.organisationId },
      { page: req.query.page, limit: req.query.limit }
    );
    return res.json({
      success: true,
      message: "Public expense traceability fetched successfully",
      ...result,
    });
  } catch (error) {
    return sendError(res, error);
  }
}

async function attachEvidence(req, res) {
  try {
    const evidence = await poolExpenseService.attachEvidence(
      { expenseId: req.params.id, ...req.body },
      req.user
    );
    return res.status(201).json({
      success: true,
      message: "Evidence document linked to reported expense",
      data: evidence,
    });
  } catch (error) {
    return sendError(res, error);
  }
}

module.exports = {
  createExpense,
  listOrganisationExpenses,
  getPublicTraceability,
  attachEvidence,
};
