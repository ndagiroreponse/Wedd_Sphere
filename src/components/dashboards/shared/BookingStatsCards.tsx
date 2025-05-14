"use client";

import { StatsCardsGrid } from "@/components/dashboards/shared/stats-cards";
import { Calendar, Clock, DollarSign, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { useToast } from "@/components/toast-provider";
import { useSession } from "next-auth/react";

export function BookingStatsCards() {
  const { data: session, status } = useSession();
  const role = session?.user?.role; // Get role directly from session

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
      // Don't fetch if not authenticated or role not available
      if (status !== "authenticated" || !role) return;

      try {
        setLoading(true);
        let response;

        if (role === "ADMIN") {
          response = await fetch("/api/admin/bookings/stats");
        } else if (role === "VENDOR") {
          response = await fetch("/api/vendor/bookings/stats");
        } else if (role === "USER" || role === "CUSTOMER") {
          response = await fetch("/api/customer/bookings/stats");
        } else {
          throw new Error("Invalid role");
        }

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
  }, [toast, status, role]); // Add status and role to dependencies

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

    // Sho Active Customers card only for ADMIN and VENDOR roles
    ...(role === "ADMIN" || role === "VENDOR"
      ? [
          {
            title: "Bookings This Month",
            value: stats.bookingsThisMonth.toString(),
            change: 0,
            icon: <Calendar className="h-4 w-4" />,
            color: "primary" as const,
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
        ]
      : []),
  ];

  // Return null if not authenticated to prevent flash of content
  if (status !== "authenticated") return null;

  return <StatsCardsGrid cards={cards} />;
}
