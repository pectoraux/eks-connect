import type { ViewId } from "@/lib/types";
import {
  Home,
  Compass,
  Radio,
  Users,
  Briefcase,
  Sparkles,
  BarChart3,
  ShieldCheck,
  BookOpen,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  id: ViewId;
  label: string;
  short: string;
  icon: LucideIcon;
  description: string;
  accent: string;
}

export const NAV_ITEMS: NavItem[] = [
  {
    id: "home",
    label: "Home",
    short: "Home",
    icon: Home,
    description: "Interest graph & activity",
    accent: "text-emerald-400",
  },
  {
    id: "discover",
    label: "Discover",
    short: "Discover",
    icon: Compass,
    description: "People & matches",
    accent: "text-rose-400",
  },
  {
    id: "streams",
    label: "Live Streams",
    short: "Streams",
    icon: Radio,
    description: "Live browsing streams",
    accent: "text-amber-400",
  },
  {
    id: "friends",
    label: "Friends",
    short: "Friends",
    icon: Users,
    description: "Network & live feed",
    accent: "text-violet-400",
  },
  {
    id: "opportunities",
    label: "Opportunities",
    short: "Opps",
    icon: Briefcase,
    description: "Professional engine",
    accent: "text-sky-400",
  },
  {
    id: "coach",
    label: "AI Coach",
    short: "Coach",
    icon: Sparkles,
    description: "Your personal AI",
    accent: "text-emerald-400",
  },
  {
    id: "insights",
    label: "Insights",
    short: "Insights",
    icon: BarChart3,
    description: "Trends & dashboards",
    accent: "text-amber-400",
  },
  {
    id: "privacy",
    label: "Privacy",
    short: "Privacy",
    icon: ShieldCheck,
    description: "Controls & data",
    accent: "text-emerald-400",
  },
  {
    id: "docs",
    label: "Guides & Docs",
    short: "Docs",
    icon: BookOpen,
    description: "User & admin guides",
    accent: "text-sky-400",
  },
  {
    id: "admin",
    label: "Admin",
    short: "Admin",
    icon: ShieldCheck,
    description: "Waitlist & users",
    accent: "text-rose-400",
  },
];
