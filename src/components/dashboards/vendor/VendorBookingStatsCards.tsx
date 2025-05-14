"use client";

import { StatsCardsGrid } from "@/components/dashboards/shared/stats-cards";
import { Calendar, Clock, DollarSign, CheckCircle } from "lucide-react";
import { useEffect, useState } from "react";
import axios from "axios";

interface StatsResponse {
  totalBookingsThisMonth: number;
  bookingGrowth: string;
  pendingThisMonth: number;
  pendingGrowth: string;
  completedThisMonth: number;
  completedGrowth: string;
  revenueThisMonth: number;
  revenueGrowth: string;
}

export function VendorBookingStatsCards() {
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axios.get("/api/vendor/bookings/stats");
        if (res.data.success) {
          setStats(res.data.data);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading || !stats) {
    return <div>Loading stats...</div>;
  }

  const cards = [
    {
      title: "Total Bookings",
      value: stats.totalBookingsThisMonth.toString(),
      change: parseFloat(stats.bookingGrowth),
      icon: <Calendar className="h-4 w-4" />,
      color: "primary" as const,
    },
    {
      title: "Revenue",
      value: `$${stats.revenueThisMonth.toFixed(2)}`,
      change: parseFloat(stats.revenueGrowth),
      icon: <DollarSign className="h-4 w-4" />,
      color: "success" as const,
    },
    {
      title: "Pending",
      value: stats.pendingThisMonth.toString(),
      change: parseFloat(stats.pendingGrowth),
      icon: <Clock className="h-4 w-4" />,
      color: "warning" as const,
    },
    {
      title: "Completed",
      value: stats.completedThisMonth.toString(),
      change: parseFloat(stats.completedGrowth),
      icon: <CheckCircle className="h-4 w-4" />,
      color: "primary" as const,
    },
  ];

  return <StatsCardsGrid cards={cards} />;
}
