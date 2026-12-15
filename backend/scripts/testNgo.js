const prisma = require("../src/database/prisma");
const bcrypt = require("bcrypt");

async function createTestNgo() {
    try {
        const ngoId = "NGO-DEMO-001";
        const plainPassword = "Demo@12345";

        const hashedPassword = await bcrypt.hash(plainPassword, 12);

        const existingNgo = await prisma.user.findFirst({
            where: {
                username: ngoId
            }
        });

        if (existingNgo) {
            await prisma.user.update({
                where: {
                    id: existingNgo.id
                },
                data: {
                    passwordHash: hashedPassword
                }
            });

            console.log("Existing test account updated.");
        } else {
            await prisma.user.create({
                data: {
                    username: ngoId,
                    email: "demo@ngo.test",
                    passwordHash: hashedPassword
                }
            });

            console.log("Test account created successfully.");
        }

        console.log("NGO Login ID:", ngoId);
        console.log("Password:", plainPassword);

    } catch (error) {
        console.error("Error:", error);
    } finally {
        await prisma.$disconnect();
    }
}

createTestNgo();