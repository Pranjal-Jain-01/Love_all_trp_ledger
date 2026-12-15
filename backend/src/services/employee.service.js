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
      const employee = await tx.user.findFirst({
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

      // Already inactive
      if (employee.status === "INACTIVE") {
        return { employee };
      }

      // Protect the last active organisation admin
      if (employee.organisationRole === "ORG_ADMIN") {
        const activeAdminCount = await tx.user.count({
          where: {
            organisationId,
            organisationRole: "ORG_ADMIN",
            status: "ACTIVE"
          }
        });

        if (activeAdminCount <= 1) {
          return { error: "LAST_ACTIVE_ADMIN" };
        }
      }

      const updatedEmployee = await tx.user.update({
        where: {
          id: employeeUserId
        },
        data: {
          status: "INACTIVE"
        },
        select: {
          id: true,
          fullName: true,
          email: true,
          organisationRole: true,
          status: true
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
      const employee = await tx.user.findFirst({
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
        const adminCount = await tx.user.count({
          where: {
            organisationId,
            organisationRole: "ORG_ADMIN"
          }
        });

        if (adminCount <= 1) {
          return { error: "LAST_ADMIN" };
        }
      }

      const updatedEmployee = await tx.user.update({
        where: {
          id: employeeUserId
        },
        data: {
          organisationRole: newRole
        },
        select: {
          id: true,
          fullName: true,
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