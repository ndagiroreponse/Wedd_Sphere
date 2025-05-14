"use client";

import { StatsCardsGrid } from "@/components/dashboards/shared/stats-cards";
import { User, UserPlus, Users, Activity } from "lucide-react";
import { useEffect, useState } from "react";
import { useToast } from "@/components/toast-provider";

interface UserStats {
  totalUsers: number;
  newThisMonth: number;
  newUserGrowth: string;
  activeToday: number;
  activeUserGrowth: string;
  vendors: number;
  vendorGrowth: string;
}

export function UserStatsCards() {
  const [stats, setStats] = useState<UserStats>({
    totalUsers: 0,
    newThisMonth: 0,
    newUserGrowth: "0",
    activeToday: 0,
    activeUserGrowth: "0",
    vendors: 0,
    vendorGrowth: "0",
  });
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/admin/users/stats");
        if (!response.ok) throw new Error("Failed to fetch user stats");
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
      title: "Total Users",
      value: stats.totalUsers.toString(),
      change: parseFloat(stats.newUserGrowth),
      icon: <Users className="h-4 w-4" />,
      color: "primary" as const,
      loading,
    },
    {
      title: "New This Month",
      value: stats.newThisMonth.toString(),
      change: parseFloat(stats.newUserGrowth),
      icon: <UserPlus className="h-4 w-4" />,
      color: "success" as const,
      loading,
    },
    {
      title: "Active Today",
      value: stats.activeToday.toString(),
      change: parseFloat(stats.activeUserGrowth),
      icon: <Activity className="h-4 w-4" />,
      color: "warning" as const,
      loading,
    },
    {
      title: "Vendors",
      value: stats.vendors.toString(),
      change: parseFloat(stats.vendorGrowth),
      icon: <User className="h-4 w-4" />,
      color: "primary" as const,
      loading,
    },
  ];

  return <StatsCardsGrid cards={cards} />;
}
