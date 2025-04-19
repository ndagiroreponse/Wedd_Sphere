"use client";

import { StatsCardsGrid } from "@/components/dashboards/shared/stats-cards";
import { Store, Star, TrendingUp, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { useToast } from "@/components/toast-provider";

export function VendorStatsCards() {
  const [stats, setStats] = useState({
    totalVendors: 0,
    pendingVendors: 0,
    featuredVendors: 0,
    activeVendors: 0,
    topRatedVendors: 0,
  });
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/admin/vendors/stats");

        if (!response.ok) throw new Error("Failed to fetch vendor stats");
        const { data } = await response.json();
        setStats(data);
      } catch (error) {
        if (error instanceof Error) {
          toast({
            message: error.message,
            type: "error",
          });
        }
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [toast]);

  const cards = [
    {
      title: "Total Vendors",
      value: stats.totalVendors.toString(),
      change: 0,
      icon: <Store className="h-4 w-4" />,
      color: "primary" as const,
      loading,
    },
    {
      title: "Featured Vendors",
      value: stats.featuredVendors.toString(),
      change: 0,
      icon: <Star className="h-4 w-4" />,
      color: "success" as const,
      loading,
    },
    {
      title: "Pending Approval",
      value: stats.pendingVendors.toString(),
      change: 0,
      icon: <TrendingUp className="h-4 w-4" />,
      color: "warning" as const,
      loading,
    },
    {
      title: "Top Rated",
      value: stats.topRatedVendors.toString(),
      change: 0,
      icon: <Users className="h-4 w-4" />,
      color: "primary" as const,
      loading,
    },
  ];

  return <StatsCardsGrid cards={cards} />;
}
