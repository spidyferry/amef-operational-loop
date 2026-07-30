import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "fs";
import { join } from "path";

const SRC = join(__dirname, "..", "..", "src");

function listFiles(dir: string, ext: string[]): string[] {
  if (!existsSync(dir)) return [];
  const { readdirSync, statSync } = require("fs");
  const results: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      results.push(...listFiles(full, ext));
    } else if (ext.some((e) => entry.endsWith(e))) {
      results.push(full);
    }
  }
  return results;
}

describe("Architecture boundary enforcement", () => {
  it("domain layer files do not import @prisma/client", () => {
    const domainFiles = listFiles(join(SRC, "modules"), [".ts", ".tsx"]).filter(
      (f) => f.includes("/domain/"),
    );

    for (const file of domainFiles) {
      const content = readFileSync(file, "utf-8");
      expect(content, `${file} should not import @prisma/client`).not.toContain(
        "@prisma/client",
      );
    }
  });

  it("domain layer files do not import next", () => {
    const domainFiles = listFiles(join(SRC, "modules"), [".ts", ".tsx"]).filter(
      (f) => f.includes("/domain/"),
    );

    for (const file of domainFiles) {
      const content = readFileSync(file, "utf-8");
      expect(content, `${file} should not import next`).not.toContain(
        'from "next',
      );
      expect(content).not.toContain('from "next/');
    }
  });

  it("domain layer files do not import from infrastructure", () => {
    const domainFiles = listFiles(join(SRC, "modules"), [".ts", ".tsx"]).filter(
      (f) => f.includes("/domain/"),
    );

    for (const file of domainFiles) {
      const content = readFileSync(file, "utf-8");
      expect(content, `${file} should not import infrastructure`).not.toContain(
        "/infrastructure/",
      );
    }
  });

  it("domain layer files do not import from @/server", () => {
    const domainFiles = listFiles(join(SRC, "modules"), [".ts", ".tsx"]).filter(
      (f) => f.includes("/domain/"),
    );

    for (const file of domainFiles) {
      const content = readFileSync(file, "utf-8");
      expect(content, `${file} should not import @/server`).not.toContain(
        "@/server",
      );
    }
  });

  it("API route handlers do not import @prisma/client directly", () => {
    const apiFiles = listFiles(join(SRC, "app", "api"), [".ts", ".tsx"]);

    for (const file of apiFiles) {
      const content = readFileSync(file, "utf-8");
      expect(
        content,
        `${file} should not import @prisma/client directly`,
      ).not.toContain('from "@prisma/client"');
    }
  });

  it("React components do not import @prisma/client", () => {
    const componentFiles = listFiles(join(SRC, "components"), [".ts", ".tsx"]);

    for (const file of componentFiles) {
      const content = readFileSync(file, "utf-8");
      expect(content, `${file} should not import @prisma/client`).not.toContain(
        "@prisma/client",
      );
    }
  });

  it("ESLint config has no-restricted-imports for domain layer", () => {
    const eslintConfig = readFileSync(
      join(__dirname, "..", "..", ".eslintrc.json"),
      "utf-8",
    );
    expect(eslintConfig).toContain("no-restricted-imports");
    expect(eslintConfig).toContain("domain");
  });

  it("every module has index.ts", () => {
    const modulesDir = join(SRC, "modules");
    const { readdirSync, statSync } = require("fs");
    const moduleDirs = readdirSync(modulesDir).filter((d: string) =>
      statSync(join(modulesDir, d)).isDirectory(),
    );

    for (const dir of moduleDirs) {
      const indexPath = join(modulesDir, dir, "index.ts");
      expect(existsSync(indexPath), `${dir}/index.ts should exist`).toBe(true);
    }
  });

  it("every module has domain, application, infrastructure, and api subdirectories", () => {
    const modulesDir = join(SRC, "modules");
    const { readdirSync, statSync } = require("fs");
    const moduleDirs = readdirSync(modulesDir).filter((d: string) =>
      statSync(join(modulesDir, d)).isDirectory(),
    );

    for (const dir of moduleDirs) {
      for (const sub of ["domain", "application", "infrastructure", "api"]) {
        const subPath = join(modulesDir, dir, sub);
        expect(existsSync(subPath), `${dir}/${sub} should exist`).toBe(true);
      }
    }
  });
});
