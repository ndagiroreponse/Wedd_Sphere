"use client";

import { StatsCardsGrid } from "@/components/dashboards/shared/stats-cards";
import { Calendar, Clock, DollarSign, CheckCircle } from "lucide-react";

export function VendorBookingStatsCards() {
  const cards = [
    {
      title: "Total Bookings",
      value: "156",
      change: 8,
      icon: <Calendar className="h-4 w-4" />,
      color: "primary" as const,
    },
    {
      title: "Revenue",
      value: "$12,345",
      change: 12,
      icon: <DollarSign className="h-4 w-4" />,
      color: "success" as const,
    },
    {
      title: "Pending",
      value: "24",
      change: -2,
      icon: <Clock className="h-4 w-4" />,
      color: "warning" as const,
    },
    {
      title: "Completed",
      value: "89",
      change: 5,
      icon: <CheckCircle className="h-4 w-4" />,
      color: "primary" as const,
    },
  ];

  return <StatsCardsGrid cards={cards} />;
}
