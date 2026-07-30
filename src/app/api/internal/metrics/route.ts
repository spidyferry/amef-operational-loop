import { NextRequest, NextResponse } from "next/server";
import { prometheus } from "@/modules/hardening/application/runtime";
export async function GET(req: NextRequest) {
  if (
    req.headers.get("authorization") !==
      `Bearer ${process.env.METRICS_TOKEN}` ||
    !process.env.METRICS_TOKEN
  )
    return NextResponse.json({ error: "NOT_AUTHORIZED" }, { status: 401 });
  return new NextResponse(prometheus(), {
    headers: {
      "Content-Type": "text/plain; version=0.0.4",
      "Cache-Control": "no-store",
    },
  });
}
