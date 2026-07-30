/**
 * Compatibility export for modules importing "@/server/db/prisma".
 *
 * The canonical Prisma singleton is defined in "@/server/db".
 * Re-exporting it here avoids creating a second PrismaClient instance.
 */
export { prisma } from "@/server/db";
