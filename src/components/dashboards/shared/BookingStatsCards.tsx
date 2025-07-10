"use client";

import { StatsCardsGrid } from "@/components/dashboards/shared/stats-cards";
import {
  Calendar,
  Clock,
  DollarSign,
  Users,
  TrendingUp,
  CheckCircle,
  CreditCard,
  Hourglass,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useToast } from "@/components/toast-provider";
import { useSession } from "next-auth/react";

interface BookingStats {
  // Core metrics
  totalBookings: number;
  bookingsThisMonth: number;
  bookingGrowth: string;
  bookingsToday: number;
  bookingsYesterday: number;
  dailyBookingGrowth: string;

  // Status breakdown
  pendingBookings: number;
  cancelledBookings: number;
  cancelledBookingsGrowth: string;

  // Revenue breakdown
  revenuePaid: number;
  revenuePaidGrowth: string;
  revenuePending: number;
  revenuePendingGrowth: string;
  totalRevenue: number;
  totalRevenueGrowth: string;

  // Customer metrics
  activeCustomers: number;
  activeCustomersGrowth: string;

  // Backward compatibility
  revenueThisMonth: number;
  revenueGrowth: string;
}

export function BookingStatsCards() {
  const { data: session, status } = useSession();
  const role = session?.user?.role;

  const [stats, setStats] = useState<BookingStats>({
    totalBookings: 0,
    bookingsThisMonth: 0,
    bookingGrowth: "0.0%",
    bookingsToday: 0,
    bookingsYesterday: 0,
    dailyBookingGrowth: "0.0%",
    pendingBookings: 0,
    cancelledBookings: 0,
    cancelledBookingsGrowth: "0.0%",
    revenuePaid: 0,
    revenuePaidGrowth: "0.0%",
    revenuePending: 0,
    revenuePendingGrowth: "0.0%",
    totalRevenue: 0,
    totalRevenueGrowth: "0.0%",
    activeCustomers: 0,
    activeCustomersGrowth: "0.0%",
    revenueThisMonth: 0,
    revenueGrowth: "0.0%",
  });
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  // Helper function to parse growth percentage
  const parseGrowth = (growthStr: string): number => {
    return parseFloat(growthStr.replace(/[+%]/g, ""));
  };

  useEffect(() => {
    const fetchStats = async () => {
      if (status !== "authenticated" || !role) return;

      try {
        setLoading(true);
        let response;

        if (role === "ADMIN") {
          response = await fetch("/api/admin/bookings/stats");
        } else if (role === "VENDOR") {
          response = await fetch("/api/vendor/bookings/stats");
        } else if (role === "CUSTOMER") {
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
  }, [toast, status, role]);

  // Build cards based on role
  const buildCards = () => {
    const baseCards = [
      {
        title: "Total Bookings",
        value: stats.totalBookings.toString(),
        change: parseGrowth(stats.bookingGrowth),
        icon: <Calendar className="h-4 w-4" />,
        color: "primary" as const,
        loading,
      },
      {
        title: "Monthly Bookings",
        value: stats.bookingsThisMonth.toString(),
        change: parseGrowth(stats.bookingGrowth),
        icon: <TrendingUp className="h-4 w-4" />,
        color: "primary" as const,
        loading,
      },
      {
        title: "Total Revenue",
        value: `RWF ${stats.totalRevenue.toLocaleString()}`,
        change: parseGrowth(stats.totalRevenueGrowth),
        icon: <DollarSign className="h-4 w-4" />,
        color: "success" as const,
        loading,
      },
      {
        title: "Pending Bookings",
        value: stats.pendingBookings.toString(),
        change: parseGrowth(stats.revenuePendingGrowth),
        icon: <Clock className="h-4 w-4" />,
        color: "warning" as const,
        loading,
      },
    ];

    // Role-specific cards
    if (role === "ADMIN" || role === "VENDOR") {
      const adminVendorCards = [
        {
          title: "Active Customers",
          value: stats.activeCustomers.toString(),
          change: parseGrowth(stats.activeCustomersGrowth),
          icon: <Users className="h-4 w-4" />,
          color: "primary" as const,
          loading,
        },
        {
          title: "Revenue Paid",
          value: `RWF ${stats.revenuePaid.toLocaleString()}`,
          change: parseGrowth(stats.revenuePaidGrowth),
          icon: <CreditCard className="h-4 w-4" />,
          color: "success" as const,
          loading,
        },
        {
          title: "Revenue Pending",
          value: `RWF ${stats.revenuePending.toLocaleString()}`,
          change: parseGrowth(stats.revenuePendingGrowth),
          icon: <Hourglass className="h-4 w-4" />,
          color: "warning" as const,
          loading,
        },
        {
          title: "Cancelled Bookings",
          value: stats.cancelledBookings.toString(),
          change: parseGrowth(stats.cancelledBookingsGrowth),
          icon: <CheckCircle className="h-4 w-4" />,
          color: "success" as const,
          loading,
        },
      ];

      return [...baseCards, ...adminVendorCards];
    }

    // Customer-specific cards
    if (role === "CUSTOMER") {
      const customerCards = [
        {
          title: "Daily Bookings",
          value: stats.bookingsToday.toString(),
          change: parseGrowth(stats.dailyBookingGrowth),
          icon: <Calendar className="h-4 w-4" />,
          color: "primary" as const,
          loading,
        },
        {
          title: "Cancelled Bookings",
          value: stats.cancelledBookings.toString(),
          change: 0,
          icon: <CheckCircle className="h-4 w-4" />,
          color: "success" as const,
          loading,
        },
      ];

      return [...baseCards.slice(0, 2), ...customerCards, baseCards[3]];
    }

    return baseCards;
  };

  // Return null if not authenticated to prevent flash of content
  if (status !== "authenticated") return null;

  return <StatsCardsGrid cards={buildCards()} />;
}
