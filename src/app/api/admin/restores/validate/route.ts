import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
export async function POST(req: NextRequest) {
  return withPermission(req, "release_gate.assess", async () =>
    NextResponse.json(
      {
        status: "VALIDATION_REQUIRES_CLI",
        command: "./scripts/backup/restore-validate.sh --manifest <path>",
        destructiveExecutionAvailable: false,
      },
      { status: 202 },
    ),
  );
}
