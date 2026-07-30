/**
 * Compatibility export for modules that import Prisma from "@/lib/prisma".
 *
 * The canonical Prisma singleton lives in src/server/db.ts. Re-exporting it
 * here prevents multiple PrismaClient instances and keeps legacy imports
 * working while the codebase is migrated gradually.
 */
export { prisma } from "@/server/db";
