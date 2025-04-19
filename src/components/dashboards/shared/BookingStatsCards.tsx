"use client";

import { StatsCardsGrid } from "@/components/dashboards/shared/stats-cards";
import { Calendar, Clock, DollarSign, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { useToast } from "@/components/toast-provider";

export function BookingStatsCards() {
  const [stats, setStats] = useState({
    totalBookings: 0,
    bookingsThisMonth: 0,
    bookingGrowth: "0",
    bookingsToday: 0,
    pendingBookings: 0,
    revenueThisMonth: 0,
    revenueGrowth: "0",
    activeCustomers: 0,
  });
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/admin/bookings/stats");

        if (!response.ok) throw new Error("Failed to fetch booking stats");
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
      title: "Total Bookings",
      value: stats.totalBookings.toString(),
      change: parseFloat(stats.bookingGrowth),
      icon: <Calendar className="h-4 w-4" />,
      color: "primary" as const,
      loading,
    },
    {
      title: "Revenue",
      value: `$${stats.revenueThisMonth.toLocaleString()}`,
      change: parseFloat(stats.revenueGrowth),
      icon: <DollarSign className="h-4 w-4" />,
      color: "success" as const,
      loading,
    },
    {
      title: "Pending Approval",
      value: stats.pendingBookings.toString(),
      change: 0,
      icon: <Clock className="h-4 w-4" />,
      color: "warning" as const,
      loading,
    },
    {
      title: "Active Customers",
      value: stats.activeCustomers.toString(),
      change: 0,
      icon: <Users className="h-4 w-4" />,
      color: "primary" as const,
      loading,
    },
  ];

  return <StatsCardsGrid cards={cards} />;
}
