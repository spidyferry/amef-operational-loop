export interface NavItem {
  label: string;
  href: string;
  icon: string;
  requiredPermission?: string;
  roles?: string[];
}

export const NAV_SECTIONS: Record<string, NavItem[]> = {
  public: [
    { label: "Home", href: "/", icon: "Home" },
    { label: "Facilities", href: "/facilities", icon: "Building2" },
  ],
  contributor: [
    { label: "Dashboard", href: "/contribute", icon: "LayoutDashboard" },
    {
      label: "History",
      href: "/contribute/history",
      icon: "History",
      requiredPermission: "observation.read.own",
    },
    {
      label: "Rewards",
      href: "/contribute/rewards",
      icon: "Gift",
      requiredPermission: "reward.read.own",
    },
    { label: "Profile", href: "/contribute/profile", icon: "User" },
  ],
  officer: [
    { label: "Dashboard", href: "/officer", icon: "LayoutDashboard" },
    {
      label: "Tasks",
      href: "/officer/tasks",
      icon: "ClipboardList",
      requiredPermission: "human_task.read.assigned",
    },
    {
      label: "Quarantine",
      href: "/officer/quarantine",
      icon: "ShieldAlert",
      requiredPermission: "quarantine.read",
    },
    {
      label: "History",
      href: "/officer/history",
      icon: "History",
      requiredPermission: "observation.read.own",
    },
  ],
  administrator: [
    {
      label: "Dashboard",
      href: "/admin",
      icon: "LayoutDashboard",
      requiredPermission: "facility.read",
    },
    {
      label: "Users",
      href: "/admin/users",
      icon: "Users",
      requiredPermission: "facility.manage",
    },
    {
      label: "Facilities",
      href: "/admin/facilities",
      icon: "Building2",
      requiredPermission: "facility.read",
    },
    {
      label: "Zones",
      href: "/admin/zones",
      icon: "MapPin",
      requiredPermission: "zone.read",
    },
    {
      label: "Producers",
      href: "/admin/producers",
      icon: "Cpu",
      requiredPermission: "producer.read",
    },
    {
      label: "Configuration",
      href: "/admin/configuration",
      icon: "Settings",
      requiredPermission: "configuration.read",
    },
    {
      label: "System",
      href: "/admin/system",
      icon: "Server",
      requiredPermission: "facility.read",
    },
  ],
  research: [
    { label: "Dashboard", href: "/research", icon: "LayoutDashboard" },
    {
      label: "Episodes",
      href: "/research/episodes",
      icon: "Brain",
      requiredPermission: "trace.read",
    },
    {
      label: "Trace",
      href: "/research/trace",
      icon: "GitBranch",
      requiredPermission: "trace.read",
    },
    {
      label: "Knowledge",
      href: "/research/knowledge",
      icon: "BookOpen",
      requiredPermission: "knowledge.read",
    },
    {
      label: "Datasets",
      href: "/research/datasets",
      icon: "Database",
      requiredPermission: "dataset.read",
    },
    {
      label: "Conformance",
      href: "/research/conformance",
      icon: "ClipboardCheck",
      requiredPermission: "conformance.manage",
    },
  ],
};

export function getNavItemsForArea(
  area: keyof typeof NAV_SECTIONS,
  userPermissions: Set<string>,
  userRoles: string[],
): NavItem[] {
  const items = NAV_SECTIONS[area] ?? [];
  return items.filter((item) => {
    if (
      item.requiredPermission &&
      !userPermissions.has(item.requiredPermission)
    ) {
      return false;
    }
    if (item.roles && !item.roles.some((r) => userRoles.includes(r))) {
      return false;
    }
    return true;
  });
}
