const jwt =require("jsonwebtoken");
const prisma = require("../database/prisma");


async function viewEmployees(req, res) {
    try {
        // 1. Get logged-in user and NGO ID
        const userId = req.user.id;
        const organisationId = req.params.organisationId;

        // 2. Check whether the user is an NGO Admin
        const admin = await prisma.organisationMembership.findFirst({
            where: {
                userId,
                organisationId,
                role: "ORG_ADMIN",
                isActive: true
            }
        });

        if (!admin) {
            return res.status(403).json({
                message: "Only NGO Admin can view employees"
            });
        }

        // 3. Fetch employees belonging to the NGO
        const employees = await prisma.organisationMembership.findMany({
            where: {
                organisationId,
                isActive: true,
                role: {
                    in: [
                        "FINANCE_OFFICER",
                        "FIELD_WORKER",
                        "SUPERVISOR"
                    ]
                }
            },
            select: {
                id: true,
                role: true,
                isActive: true,
                createdAt: true,

                user: {
                    select: {
                        id: true,
                        displayName: true,
                        email: true,
                        isActive: true,
                        createdAt: true
                    }
                }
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




module.exports = {
    viewEmployees
};