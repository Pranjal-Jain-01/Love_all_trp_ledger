const prisma = require("../database/prisma");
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

async function viewEmployees(req, res) {
  try {
    // 1. Get logged-in user and organisation ID
    const userId = req.user.id;
    const organisationId = req.user.organisationId;

    if (!organisationId) {
      return res.status(400).json({
        message: "User is not linked to an organisation"
      });
    }

    // 2. Check whether the user is an NGO Admin
    const admin = await prisma.User.findFirst({
      where: {
        id: userId,
        organisationId,
        organisationRole: "ORG_ADMIN",
        organisationMembershipStatus: "ACTIVE"
      }
    });

    if (!admin) {
      return res.status(403).json({
        message: "Only NGO Admin can view employees"
      });
    }

    // 3. Fetch employees belonging to the NGO
    const employees = await prisma.User.findMany({
      where: {
        organisationId,
        organisationMembershipStatus: "ACTIVE",
        organisationRole: {
          in: [
            "FINANCE_OFFICER",
            "FIELD_WORKER",
            "SUPERVISOR"
          ]
        }
      },
      select: {
        id: true,
        username: true,
        email: true,
        organisationRole: true,
        organisationMembershipStatus: true,
        createdAt: true
      }
    });

    // 4. Check whether employees exist
    if (employees.length === 0) {
      return res.status(200).json({
        message: "No employees found",
        employees: []
      });
    }

    // 5. Send employee details
    return res.status(200).json({
      message: "Employees fetched successfully",
      totalEmployees: employees.length,
      employees
    });

  } catch (error) {
    console.error("View Employees Error:", error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
}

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
  deactivateEmployeeAccount,
  viewEmployees
};