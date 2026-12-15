const { changeEmployeeRole } = require("../services/employee.service");
const { deactivateEmployee } = require("../services/employee.service");

const ALLOWED_ROLES = [
  "ORG_ADMIN",
  "FINANCE_OFFICER",
  "FIELD_WORKER",
  "SUPERVISOR",
  "INDEPENDENT_VERIFIER",
  "AUDITOR"
];

async function updateEmployeeRole(req, res, next) {
  try {
    const { organisationRole } = req.body;

    if (!ALLOWED_ROLES.includes(organisationRole)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee role"
      });
    }

    const result = await changeEmployeeRole({
      organisationId: req.user.organisationId,
      employeeUserId: req.params.userId,
      newRole: organisationRole,
      changedByUserId: req.user.id
    });

    if (result.error) {
      const errors = {
        EMPLOYEE_NOT_FOUND: [404, "Employee not found in your organisation"],
        CANNOT_CHANGE_OWN_ROLE: [400, "You cannot change your own role"],
        LAST_ADMIN: [400, "Cannot remove the last organisation admin"]
      };

      const [statusCode, message] = errors[result.error];

      return res.status(statusCode).json({
        success: false,
        message
      });
    }

    return res.status(200).json({
      success: true,
      message: "Employee role updated successfully",
      data: result.employee
    });

  } catch (error) {
    next(error);
  }
}


async function deactivateEmployeeAccount(req, res, next) {
  try {
    const { status } = req.body;

    if (status !== "INACTIVE") {
      return res.status(400).json({
        success: false,
        message: "Status must be INACTIVE"
      });
    }

    const result = await deactivateEmployee({
      organisationId: req.user.organisationId,
      employeeUserId: req.params.userId,
      changedByUserId: req.user.id
    });

    if (result.error) {
      const errors = {
        EMPLOYEE_NOT_FOUND: [404, "Employee not found in your organisation"],
        CANNOT_DEACTIVATE_SELF: [400, "You cannot deactivate your own account"],
        LAST_ACTIVE_ADMIN: [400, "Cannot deactivate the last active organisation admin"]
      };

      const [statusCode, message] = errors[result.error];

      return res.status(statusCode).json({
        success: false,
        message
      });
    }

    return res.status(200).json({
      success: true,
      message: "Employee account deactivated successfully",
      data: result.employee
    });

  } catch (error) {
    next(error);
  }
}



module.exports = {
  updateEmployeeRole,
  deactivateEmployeeAccount
};