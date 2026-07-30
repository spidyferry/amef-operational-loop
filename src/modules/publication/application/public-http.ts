import { NextRequest, NextResponse } from "next/server";
import { publicEtag } from "./public-monitor-service";
export function publicJson(
  request: NextRequest,
  payload: unknown,
  status = 200,
) {
  const etag = publicEtag(payload);
  if (request.headers.get("if-none-match") === etag)
    return new NextResponse(null, {
      status: 304,
      headers: {
        ETag: etag,
        "Cache-Control": "public, max-age=15, stale-while-revalidate=45",
      },
    });
  return NextResponse.json(payload, {
    status,
    headers: {
      ETag: etag,
      "Cache-Control": "public, max-age=15, stale-while-revalidate=45",
      Vary: "Accept-Encoding",
    },
  });
}
export function queryFrom(request: NextRequest) {
  const p = request.nextUrl.searchParams;
  return {
    page: Number(p.get("page") || 1),
    pageSize: Number(p.get("page_size") || 12),
    search: p.get("search") || undefined,
    operationalMode: p.get("operational_mode") || undefined,
    outcomeType: p.get("outcome_type") || undefined,
    sort: (p.get("sort") || "name") as any,
    direction: (p.get("direction") || "asc") as any,
  };
}
