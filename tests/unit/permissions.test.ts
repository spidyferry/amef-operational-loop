import { describe, it, expect } from "vitest";
import {
  ROLE_PERMISSIONS,
  getPermissionsForRoles,
  hasPermission,
  ALL_ROLES,
  ALL_PERMISSIONS,
  type RoleName,
} from "@/modules/identity/domain/permissions";

describe("RBAC permissions", () => {
  it("has exactly 8 roles", () => {
    expect(ALL_ROLES).toHaveLength(8);
  });

  it("has 32 permissions", () => {
    expect(ALL_PERMISSIONS.length).toBe(32);
  });

  it("administrator has facility.manage permission", () => {
    expect(hasPermission(["ADMINISTRATOR"], "facility.manage")).toBe(true);
  });

  it("contributor does not have facility.manage permission", () => {
    expect(hasPermission(["CONTRIBUTOR"], "facility.manage")).toBe(false);
  });

  it("contributor has observation.create permission", () => {
    expect(hasPermission(["CONTRIBUTOR"], "observation.create")).toBe(true);
  });

  it("researcher has audit.read permission", () => {
    expect(hasPermission(["RESEARCHER"], "audit.read")).toBe(true);
  });

  it("researcher does not have facility.manage permission", () => {
    expect(hasPermission(["RESEARCHER"], "facility.manage")).toBe(false);
  });

  it("conformance assessor has conformance.manage permission", () => {
    expect(hasPermission(["CONFORMANCE_ASSESSOR"], "conformance.manage")).toBe(
      true,
    );
  });

  it("parking officer has human_task.respond permission", () => {
    expect(hasPermission(["PARKING_OFFICER"], "human_task.respond")).toBe(true);
  });

  it("system service has learning.execute permission", () => {
    expect(hasPermission(["SYSTEM_SERVICE"], "learning.execute")).toBe(true);
  });

  it("system service does not have facility.manage permission", () => {
    expect(hasPermission(["SYSTEM_SERVICE"], "facility.manage")).toBe(false);
  });

  it("getPermissionsForRoles returns union of permissions", () => {
    const perms = getPermissionsForRoles(["CONTRIBUTOR", "RESEARCHER"]);
    expect(perms.has("observation.create")).toBe(true);
    expect(perms.has("audit.read")).toBe(true);
    expect(perms.has("facility.manage")).toBe(false);
  });

  it("every role has at least one permission", () => {
    for (const role of ALL_ROLES) {
      const perms = ROLE_PERMISSIONS[role as RoleName];
      expect(perms, `Role ${role} should have permissions`).toBeDefined();
      expect(perms.length).toBeGreaterThan(0);
    }
  });

  it("every permission in ROLE_PERMISSIONS is a valid Permission", () => {
    const validPerms = new Set<string>(ALL_PERMISSIONS);
    for (const role of ALL_ROLES) {
      const perms = ROLE_PERMISSIONS[role as RoleName] ?? [];
      for (const p of perms) {
        expect(
          validPerms.has(p),
          `Invalid permission ${p} for role ${role}`,
        ).toBe(true);
      }
    }
  });
});
