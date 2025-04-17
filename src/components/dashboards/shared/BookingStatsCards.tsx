"use client";

import { StatsCardsGrid } from "@/components/dashboards/shared/stats-cards";
import { Calendar, Clock, DollarSign, Users } from "lucide-react";

export function BookingStatsCards() {
  const cards = [
    {
      title: "Total Bookings",
      value: "1,234",
      change: 12,
      icon: <Calendar className="h-4 w-4" />,
      color: "primary" as const,
    },
    {
      title: "Revenue",
      value: "$34,567",
      change: 8,
      icon: <DollarSign className="h-4 w-4" />,
      color: "success" as const,
    },
    {
      title: "Pending Approval",
      value: "56",
      change: -3,
      icon: <Clock className="h-4 w-4" />,
      color: "warning" as const,
    },
    {
      title: "Active Customers",
      value: "789",
      change: 5,
      icon: <Users className="h-4 w-4" />,
      color: "primary" as const,
    },
  ];

  return <StatsCardsGrid cards={cards} />;
}
