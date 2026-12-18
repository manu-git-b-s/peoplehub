import {
  BarChart3,
  Bell,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  Clock3,
  FileText,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  Users,
} from "lucide-react";

export const navigation = [
  {
    label: "Workspace",
    items: [
      ["Dashboard", LayoutDashboard],
      ["Employees", Users],
      ["Departments", Building2],
      ["Organization chart", Building2],
      ["Attendance", Clock3],
      ["Leave requests", CalendarDays],
    ],
  },
  {
    label: "People & Operations",
    items: [
      ["Onboarding", BriefcaseBusiness],
      ["Documents", FileText],
      ["Performance", BarChart3],
      ["Announcements", Bell],
      ["Reports", BarChart3],
    ],
  },
  {
    label: "Administration",
    items: [
      ["Users", Users],
      ["Roles & permissions", ShieldCheck],
      ["Audit logs", FileText],
      ["Settings", Settings],
    ],
  },
] as const;
