export type RoleName =
  | "CONTRIBUTOR"
  | "PARKING_OFFICER"
  | "VALIDATOR"
  | "FRAME_ANNOTATOR"
  | "ADMINISTRATOR"
  | "RESEARCHER"
  | "CONFORMANCE_ASSESSOR"
  | "SYSTEM_SERVICE";

export type Permission =
  | "facility.read"
  | "facility.manage"
  | "zone.read"
  | "zone.manage"
  | "capacity.manage"
  | "configuration.read"
  | "configuration.manage"
  | "configuration.approve"
  | "configuration.activate"
  | "producer.read"
  | "producer.manage"
  | "artifact.read"
  | "artifact.manage"
  | "observation.create"
  | "observation.read.own"
  | "observation.read.all"
  | "human_task.read.assigned"
  | "human_task.respond"
  | "validation.perform"
  | "quarantine.read"
  | "quarantine.manage"
  | "reward.read.own"
  | "reward.manage"
  | "knowledge.read"
  | "knowledge.manage"
  | "learning.execute"
  | "dataset.read"
  | "dataset.manage"
  | "model.read"
  | "model.manage"
  | "trace.read"
  | "trace.export"
  | "replay.execute"
  | "audit.read"
  | "audit.verify"
  | "audit.export"
  | "conformance.manage"
  | "analytics.read"
  | "analytics.execute"
  | "analytics.export"
  | "conformance.read"
  | "conformance.execute"
  | "conformance.waive"
  | "release_gate.read"
  | "release_gate.assess";

export const ALL_ROLES: RoleName[] = [
  "CONTRIBUTOR",
  "PARKING_OFFICER",
  "VALIDATOR",
  "FRAME_ANNOTATOR",
  "ADMINISTRATOR",
  "RESEARCHER",
  "CONFORMANCE_ASSESSOR",
  "SYSTEM_SERVICE",
];

export const ALL_PERMISSIONS: Permission[] = [
  "facility.read",
  "facility.manage",
  "zone.read",
  "zone.manage",
  "capacity.manage",
  "configuration.read",
  "configuration.manage",
  "configuration.approve",
  "configuration.activate",
  "producer.read",
  "producer.manage",
  "artifact.read",
  "artifact.manage",
  "observation.create",
  "observation.read.own",
  "observation.read.all",
  "human_task.read.assigned",
  "human_task.respond",
  "validation.perform",
  "quarantine.read",
  "quarantine.manage",
  "reward.read.own",
  "reward.manage",
  "knowledge.read",
  "knowledge.manage",
  "learning.execute",
  "dataset.read",
  "dataset.manage",
  "model.read",
  "model.manage",
  "trace.read",
  "trace.export",
  "replay.execute",
  "audit.read",
  "audit.verify",
  "audit.export",
  "conformance.manage",
  "analytics.read",
  "analytics.execute",
  "analytics.export",
  "conformance.read",
  "conformance.execute",
  "conformance.waive",
  "release_gate.read",
  "release_gate.assess",
];

export const ROLE_PERMISSIONS: Record<RoleName, Permission[]> = {
  ADMINISTRATOR: [
    "facility.read",
    "facility.manage",
    "zone.read",
    "zone.manage",
    "capacity.manage",
    "configuration.read",
    "configuration.manage",
    "configuration.approve",
    "configuration.activate",
    "producer.read",
    "producer.manage",
    "artifact.read",
    "artifact.manage",
    "observation.read.all",
    "quarantine.read",
    "quarantine.manage",
    "reward.manage",
    "knowledge.read",
    "knowledge.manage",
    "dataset.read",
    "dataset.manage",
    "model.read",
    "model.manage",
    "trace.read",
    "trace.export",
    "replay.execute",
    "audit.read",
    "audit.verify",
    "audit.export",
    "conformance.manage",

    "analytics.read",
    "analytics.execute",
    "analytics.export",
    "conformance.read",
    "conformance.execute",
    "conformance.waive",
    "release_gate.read",
    "release_gate.assess",
  ],
  CONTRIBUTOR: [
    "facility.read",
    "zone.read",
    "observation.create",
    "observation.read.own",
    "reward.read.own",
  ],
  PARKING_OFFICER: [
    "facility.read",
    "zone.read",
    "observation.create",
    "observation.read.own",
    "human_task.read.assigned",
    "human_task.respond",
    "reward.read.own",
  ],
  VALIDATOR: [
    "facility.read",
    "zone.read",
    "observation.read.all",
    "human_task.read.assigned",
    "human_task.respond",
    "validation.perform",
    "trace.read",
  ],
  FRAME_ANNOTATOR: [
    "facility.read",
    "zone.read",
    "artifact.read",
    "observation.create",
    "observation.read.own",
    "human_task.read.assigned",
    "human_task.respond",
    "reward.read.own",
  ],
  RESEARCHER: [
    "facility.read",
    "zone.read",
    "configuration.read",
    "producer.read",
    "artifact.read",
    "observation.read.all",
    "knowledge.read",
    "dataset.read",
    "model.read",
    "trace.read",
    "trace.export",
    "replay.execute",
    "audit.read",
    "audit.verify",
    "audit.export",

    "analytics.read",
    "analytics.execute",
    "analytics.export",
    "conformance.read",
    "conformance.execute",
    "release_gate.read",
  ],
  CONFORMANCE_ASSESSOR: [
    "facility.read",
    "zone.read",
    "configuration.read",
    "producer.read",
    "artifact.read",
    "observation.read.all",
    "quarantine.read",
    "knowledge.read",
    "dataset.read",
    "model.read",
    "trace.read",
    "trace.export",
    "replay.execute",
    "audit.read",
    "audit.verify",
    "audit.export",
    "conformance.manage",

    "analytics.read",
    "analytics.execute",
    "analytics.export",
    "conformance.read",
    "conformance.execute",
    "conformance.waive",
    "release_gate.read",
    "release_gate.assess",
  ],
  SYSTEM_SERVICE: [
    "configuration.read",
    "producer.read",
    "artifact.read",
    "observation.read.all",
    "learning.execute",
    "trace.read",
    "trace.export",
    "replay.execute",
    "audit.read",
    "audit.verify",
    "audit.export",

    "analytics.read",
    "analytics.execute",
    "analytics.export",
    "conformance.read",
    "conformance.execute",
  ],
};

export function getPermissionsForRoles(roles: RoleName[]): Set<Permission> {
  const perms = new Set<Permission>();
  for (const role of roles) {
    for (const perm of ROLE_PERMISSIONS[role] ?? []) {
      perms.add(perm);
    }
  }
  return perms;
}

export function hasPermission(
  roles: RoleName[],
  permission: Permission,
): boolean {
  return getPermissionsForRoles(roles).has(permission);
}
