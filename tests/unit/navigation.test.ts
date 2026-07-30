import { describe, it, expect } from "vitest";
import { getNavItemsForArea, NAV_SECTIONS } from "@/lib/navigation";

describe("Navigation visibility by role", () => {
  it("admin sees all admin nav items", () => {
    const perms = new Set([
      "facility.read",
      "facility.manage",
      "zone.read",
      "zone.manage",
      "configuration.read",
      "producer.read",
    ]);
    const items = getNavItemsForArea("administrator", perms, ["ADMINISTRATOR"]);
    expect(items.length).toBe(7);
    expect(items.some((i) => i.href === "/admin/users")).toBe(true);
    expect(items.some((i) => i.href === "/admin/system")).toBe(true);
  });

  it("contributor sees only permitted nav items", () => {
    const perms = new Set([
      "facility.read",
      "zone.read",
      "observation.create",
      "observation.read.own",
      "reward.read.own",
    ]);
    const items = getNavItemsForArea("contributor", perms, ["CONTRIBUTOR"]);
    expect(items.some((i) => i.href === "/contribute")).toBe(true);
    expect(items.some((i) => i.href === "/contribute/history")).toBe(true);
    expect(items.some((i) => i.href === "/contribute/rewards")).toBe(true);
    expect(items.some((i) => i.href === "/contribute/profile")).toBe(true);
  });

  it("officer without quarantine permission does not see quarantine nav", () => {
    const perms = new Set([
      "facility.read",
      "zone.read",
      "observation.create",
      "observation.read.own",
      "human_task.read.assigned",
      "human_task.respond",
      "reward.read.own",
    ]);
    const items = getNavItemsForArea("officer", perms, ["PARKING_OFFICER"]);
    expect(items.some((i) => i.href === "/officer/tasks")).toBe(true);
    expect(items.some((i) => i.href === "/officer/quarantine")).toBe(false);
  });

  it("researcher sees research nav items but not admin", () => {
    const perms = new Set([
      "facility.read",
      "zone.read",
      "configuration.read",
      "producer.read",
      "artifact.read",
      "observation.read.all",
      "knowledge.read",
      "dataset.read",
      "trace.read",
      "audit.read",
    ]);
    const items = getNavItemsForArea("research", perms, ["RESEARCHER"]);
    expect(items.some((i) => i.href === "/research/episodes")).toBe(true);
    expect(items.some((i) => i.href === "/research/trace")).toBe(true);
    // Researcher doesn't have conformance.manage
    expect(items.some((i) => i.href === "/research/conformance")).toBe(false);
  });

  it("public nav has no permission requirements", () => {
    const items = getNavItemsForArea("public", new Set(), []);
    expect(items.length).toBe(2);
    expect(items.some((i) => i.href === "/")).toBe(true);
    expect(items.some((i) => i.href === "/facilities")).toBe(true);
  });
});
