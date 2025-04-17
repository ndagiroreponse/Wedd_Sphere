"use client";

import { StatsCardsGrid } from "@/components/dashboards/shared/stats-cards";
import { Package, DollarSign, Star, TrendingUp } from "lucide-react";

export function ServiceStatsCards() {
  const cards = [
    {
      title: "Total Services",
      value: "12",
      change: 2,
      icon: <Package className="h-4 w-4" />,
      color: "primary" as const,
    },
    {
      title: "Monthly Revenue",
      value: "$3,456",
      change: 15,
      icon: <DollarSign className="h-4 w-4" />,
      color: "success" as const,
    },
    {
      title: "Most Popular",
      value: "Premium Package",
      icon: <Star className="h-4 w-4" />,
      color: "warning" as const,
    },
    {
      title: "Bookings Growth",
      value: "18%",
      change: 18,
      icon: <TrendingUp className="h-4 w-4" />,
      color: "primary" as const,
    },
  ];

  return <StatsCardsGrid cards={cards} />;
}
