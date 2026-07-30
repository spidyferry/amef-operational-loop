import { NextResponse } from "next/server";
import { ZodError } from "zod";
export function adminResponseError(error: unknown) {
  if (error instanceof ZodError)
    return NextResponse.json(
      { error: "VALIDATION_ERROR", issues: error.issues },
      { status: 400 },
    );
  const message = error instanceof Error ? error.message : "Operation failed";
  const status = message.includes("not found")
    ? 404
    : message.includes("overlap")
      ? 409
      : 400;
  return NextResponse.json({ error: "MANAGEMENT_ERROR", message }, { status });
}
