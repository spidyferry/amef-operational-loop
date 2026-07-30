import { NextResponse } from "next/server";
export async function GET() {
  return NextResponse.json(
    {
      openapi: "3.1.0",
      info: { title: "ParkEase API", version: "1.0.0" },
      servers: [{ url: "/" }],
      paths: {
        "/api/public/facilities": {
          get: {
            summary: "Public facility discovery",
            "x-privacy": "PUBLIC_MINIMIZED",
          },
        },
        "/api/observations": {
          post: {
            summary: "Observation Technical Intake",
            "x-idempotency-header": "Idempotency-Key",
          },
        },
        "/api/admin/releases": {
          get: { summary: "Release baselines", "x-internal": true },
        },
      },
      components: {
        securitySchemes: {
          sessionCookie: {
            type: "apiKey",
            in: "cookie",
            name: "parkease_session",
          },
        },
      },
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
