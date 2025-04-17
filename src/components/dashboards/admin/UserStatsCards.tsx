"use client";

import { StatsCardsGrid } from "@/components/dashboards/shared/stats-cards";
import { User, UserPlus, Users, Activity } from "lucide-react";

export function UserStatsCards() {
  const cards = [
    {
      title: "Total Users",
      value: "2,345",
      change: 15,
      icon: <Users className="h-4 w-4" />,
      color: "primary" as const,
    },
    {
      title: "New This Month",
      value: "156",
      change: 8,
      icon: <UserPlus className="h-4 w-4" />,
      color: "success" as const,
    },
    {
      title: "Active Today",
      value: "789",
      change: 12,
      icon: <Activity className="h-4 w-4" />,
      color: "warning" as const,
    },
    {
      title: "Vendors",
      value: "432",
      change: 5,
      icon: <User className="h-4 w-4" />,
      color: "primary" as const,
    },
  ];

  return <StatsCardsGrid cards={cards} />;
}
