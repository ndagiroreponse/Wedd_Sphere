"use client";

import { StatsCardsGrid } from "@/components/dashboards/shared/stats-cards";
import { Star, MessageSquare, ThumbsUp, AlertCircle } from "lucide-react";

export function ReviewStatsCards() {
  const cards = [
    {
      title: "Average Rating",
      value: "4.7",
      change: 0.2,
      icon: <Star className="h-4 w-4" />,
      color: "primary" as const,
    },
    {
      title: "Total Reviews",
      value: "124",
      change: 12,
      icon: <MessageSquare className="h-4 w-4" />,
      color: "success" as const,
    },
    {
      title: "Positive Reviews",
      value: "89%",
      change: 3,
      icon: <ThumbsUp className="h-4 w-4" />,
      color: "warning" as const,
    },
    {
      title: "Unanswered",
      value: "15",
      change: -2,
      icon: <AlertCircle className="h-4 w-4" />,
      color: "primary" as const,
    },
  ];

  return <StatsCardsGrid cards={cards} />;
}
