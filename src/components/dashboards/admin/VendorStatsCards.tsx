"use client";

import { StatsCardsGrid } from "@/components/dashboards/shared/stats-cards";
import { Store, Star, TrendingUp, Users } from "lucide-react";

export function VendorStatsCards() {
  const cards = [
    {
      title: "Total Vendors",
      value: "456",
      change: 8,
      icon: <Store className="h-4 w-4" />,
      color: "primary" as const,
    },
    {
      title: "Featured Vendors",
      value: "32",
      change: 2,
      icon: <Star className="h-4 w-4" />,
      color: "success" as const,
    },
    {
      title: "Pending Approval",
      value: "24",
      change: -3,
      icon: <TrendingUp className="h-4 w-4" />,
      color: "warning" as const,
    },
    {
      title: "Top Rated",
      value: "48",
      change: 5,
      icon: <Users className="h-4 w-4" />,
      color: "primary" as const,
    },
  ];

  return <StatsCardsGrid cards={cards} />;
}
