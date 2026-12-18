const prisma = require("../database/prisma");
const { Prisma } = require("@prisma/client");

async function deactivateEmployee({
  organisationId,
  employeeUserId,
  changedByUserId
}) {
  return await prisma.$transaction(
    async (tx) => {

      // Find employee in the same organisation
      const employee = await tx.User.findFirst({
        where: {
          id: employeeUserId,
          organisationId
        }
      });

      if (!employee) {
        return { error: "EMPLOYEE_NOT_FOUND" };
      }

      // Admin cannot deactivate their own account
      if (employee.id === changedByUserId) {
        return { error: "CANNOT_DEACTIVATE_SELF" };
      }

      // Already inactive (check organisationMembershipStatus)
      if (employee.organisationMembershipStatus === "INACTIVE") {
        return { employee };
      }

      // Protect the last active organisation admin
      if (employee.organisationRole === "ORG_ADMIN") {
        const activeAdminCount = await tx.User.count({
          where: {
            organisationId,
            organisationRole: "ORG_ADMIN",
            organisationMembershipStatus: "ACTIVE"
          }
        });

        if (activeAdminCount <= 1) {
          return { error: "LAST_ACTIVE_ADMIN" };
        }
      }

      const updatedEmployee = await tx.User.update({
        where: {
          id: employeeUserId
        },
        data: {
          organisationMembershipStatus: "INACTIVE"
        },
        select: {
          id: true,
          username: true,
          email: true,
          organisationRole: true,
          organisationMembershipStatus: true
        }
      });

      return { employee: updatedEmployee };
    },
    {
      isolationLevel: Prisma.TransactionIsolationLevel.Serializable
    }
  );
}

async function changeEmployeeRole({
  organisationId,
  employeeUserId,
  newRole,
  changedByUserId
}) {
  return await prisma.$transaction(
    async (tx) => {

      // Find employee within the admin's organisation
      const employee = await tx.User.findFirst({
        where: {
          id: employeeUserId,
          organisationId: organisationId
        }
      });

      if (!employee) {
        return { error: "EMPLOYEE_NOT_FOUND" };
      }

      // Prevent an admin from changing their own role
      if (employee.id === changedByUserId) {
        return { error: "CANNOT_CHANGE_OWN_ROLE" };
      }

      // Prevent removal of the organisation's last admin
      if (
        employee.organisationRole === "ORG_ADMIN" &&
        newRole !== "ORG_ADMIN"
      ) {
        const adminCount = await tx.User.count({
          where: {
            organisationId,
            organisationRole: "ORG_ADMIN",
            organisationMembershipStatus: "ACTIVE"
          }
        });

        if (adminCount <= 1) {
          return { error: "LAST_ADMIN" };
        }
      }

      const updatedEmployee = await tx.User.update({
        where: {
          id: employeeUserId
        },
        data: {
          organisationRole: newRole
        },
        select: {
          id: true,
          username: true,
          email: true,
          organisationRole: true
        }
      });

      return { employee: updatedEmployee };
    },
    {
      isolationLevel: Prisma.TransactionIsolationLevel.Serializable
    }
  );
}

module.exports = {
  changeEmployeeRole,
  deactivateEmployee
};