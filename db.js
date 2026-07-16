const { PrismaClient } = require("@prisma/client");

// Reuse a single Prisma instance (avoids exhausting DB connections in dev)
const prisma = global._prisma || new PrismaClient();
if (process.env.NODE_ENV !== "production") global._prisma = prisma;

module.exports = prisma;
