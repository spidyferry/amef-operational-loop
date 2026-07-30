import { NextResponse } from "next/server";
import { prisma } from "@/server/db";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  return NextResponse.json({
    records: await prisma.publicationRecord.findMany({
      orderBy: [{ referenceTime: "desc" }, { id: "desc" }],
      take: 100,
    }),
  });
}
