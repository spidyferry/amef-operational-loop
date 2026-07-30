import { NextResponse } from "next/server";
import { checkReadiness } from "@/server/health";

export const dynamic = "force-dynamic";

export async function GET() {
  const result = await checkReadiness();

  const httpStatus = result.status === "ready" ? 200 : 503;

  return NextResponse.json(result, { status: httpStatus });
}
