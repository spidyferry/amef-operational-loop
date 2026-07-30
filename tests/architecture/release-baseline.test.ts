import { describe, it, expect } from "vitest";
import fs from "node:fs";
describe("release boundary", () => {
  it("has no direct trust patch route", () =>
    expect(fs.existsSync("src/app/api/producers/[id]/trust/route.ts")).toBe(
      false,
    ));
  it("keeps migration marker fail closed", () =>
    expect(
      fs.readFileSync(
        "prisma/migrations/20260727310000_final_hardening/migration.sql",
        "utf8",
      ),
    ).toContain("release gate MUST fail"));
});
