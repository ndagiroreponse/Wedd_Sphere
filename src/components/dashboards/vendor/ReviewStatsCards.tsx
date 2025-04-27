"use client";

import { StatsCardsGrid } from "@/components/dashboards/shared/stats-cards";
import { Star, MessageSquare, ThumbsUp, AlertCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { useToast } from "@/components/toast-provider";

export function ReviewStatsCards() {
  const [stats, setStats] = useState({
    averageRating: "0",
    totalReviews: 0,
    positiveReviews: 0,
    unanswered: 0,
    loading: true,
  });
  const { toast } = useToast();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch("/api/vendor/reviews/stats");

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || "Failed to fetch review stats");
        }

        const { data } = await response.json();

        setStats({
          averageRating: data.averageRating,
          totalReviews: data.totalReviews,
          positiveReviews: data.positiveReviews,
          unanswered: data.unanswered,
          loading: false,
        });
      } catch (error) {
        toast({
          message:
            error instanceof Error
              ? error.message
              : "Failed to load review stats",
          type: "error",
        });
        setStats((prev) => ({ ...prev, loading: false }));
      }
    };

    fetchStats();
  }, [toast]);

  const cards = [
    {
      title: "Average Rating",
      value: stats.averageRating,
      change: 0,
      icon: <Star className="h-4 w-4" />,
      color: "primary" as const,
      loading: stats.loading,
    },
    {
      title: "Total Reviews",
      value: stats.totalReviews.toString(),
      change: 0,
      icon: <MessageSquare className="h-4 w-4" />,
      color: "success" as const,
      loading: stats.loading,
    },
    {
      title: "Positive Reviews",
      value: `${stats.positiveReviews}%`,
      change: 0,
      icon: <ThumbsUp className="h-4 w-4" />,
      color: "warning" as const,
      loading: stats.loading,
    },
    {
      title: "Unanswered",
      value: stats.unanswered.toString(),
      change: 0,
      icon: <AlertCircle className="h-4 w-4" />,
      color: "primary" as const,
      loading: stats.loading,
    },
  ];

  return <StatsCardsGrid cards={cards} />;
}
