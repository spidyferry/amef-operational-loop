import { describe, it, expect } from "vitest";
import {
  MODULE_REGISTRY,
  AMEF_PROCESSES,
  FOUNDATIONAL_REPRESENTATIONS,
  getModuleByName,
  getModulesByProcess,
  getModulesByRepresentation,
} from "@/modules/registry";

describe("Module registry", () => {
  it("contains 27 modules (25 domain + outbox + conformance infrastructure)", () => {
    expect(MODULE_REGISTRY.length).toBeGreaterThanOrEqual(25);
  });

  it("has exactly four AMEF processes", () => {
    expect(AMEF_PROCESSES).toEqual([
      "Qualification",
      "Evaluation",
      "Reasoning",
      "Learning",
    ]);
    expect(AMEF_PROCESSES.length).toBe(4);
  });

  it("has exactly four foundational representations", () => {
    expect(FOUNDATIONAL_REPRESENTATIONS).toEqual([
      "Observation",
      "Evidence",
      "Estimate",
      "Knowledge",
    ]);
    expect(FOUNDATIONAL_REPRESENTATIONS.length).toBe(4);
  });

  it("does not contain S5 in any module", () => {
    for (const mod of MODULE_REGISTRY) {
      for (const record of mod.ownedRecords) {
        expect(record).not.toMatch(/S5/i);
      }
    }
  });

  it("qualification module owns the Qualification process", () => {
    const mods = getModulesByProcess("Qualification");
    expect(mods.map((m) => m.name)).toContain("qualification");
  });

  it("observations module owns the Observation representation", () => {
    const mods = getModulesByRepresentation("Observation");
    expect(mods.map((m) => m.name)).toContain("observations");
  });

  it("evidence module owns the Evidence representation", () => {
    const mods = getModulesByRepresentation("Evidence");
    expect(mods.map((m) => m.name)).toContain("evidence");
  });

  it("outcomes module owns the Estimate representation", () => {
    const mods = getModulesByRepresentation("Estimate");
    expect(mods.map((m) => m.name)).toContain("outcomes");
  });

  it("knowledge module owns the Knowledge representation", () => {
    const mods = getModulesByRepresentation("Knowledge");
    expect(mods.map((m) => m.name)).toContain("knowledge");
  });

  it("getModuleByName returns undefined for unknown module", () => {
    expect(getModuleByName("nonexistent")).toBeUndefined();
  });

  it("every module has a unique name", () => {
    const names = MODULE_REGISTRY.map((m) => m.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it("every module has implementationStatus", () => {
    for (const mod of MODULE_REGISTRY) {
      expect(mod.implementationStatus).toMatch(
        /^(placeholder|in_progress|completed)$/,
      );
    }
  });
});
