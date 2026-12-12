require("dotenv").config();
const { PrismaNeon } = require("@prisma/adapter-neon");
const { PrismaClient } = require( "../generated/prisma/client.ts");

const adapter = new PrismaNeon({
  connectionString: process.env.DATABASE_URL,
});

export const prisma = new PrismaClient({
  adapter,
});