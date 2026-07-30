import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { artifactService } from "@/modules/artifacts/application/artifact-service";
export async function POST(
  r: NextRequest,
  { params }: { params: { artifactId: string } },
) {
  return withPermission(r, "artifact.read", async (c) => {
    const b = await r.json();
    return NextResponse.json(
      await artifactService.download(
        params.artifactId,
        c.user.tenantId,
        b.purpose ?? "RESEARCH_REVIEW",
      ),
    );
  });
}
