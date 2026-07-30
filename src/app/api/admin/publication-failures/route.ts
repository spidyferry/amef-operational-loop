import { NextResponse } from "next/server";
import { prisma } from "@/server/db";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  return NextResponse.json({
    failures: await prisma.publicationTechnicalFailure.findMany({
      orderBy: { occurredAt: "desc" },
      take: 100,
    }),
  });
}
