"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Users, Calendar, Briefcase, DollarSign } from "lucide-react";
import { useToast } from "@/components/toast-provider";
import { Skeleton } from "@/components/ui/skeleton";

interface StatItem {
  id: number;
  name: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  change: string;
  changeType: "positive" | "negative";
}

const StatsOverview = () => {
  const [stats, setStats] = useState<{
    totalUsers?: number;
    totalVendors?: number;
    totalBookings?: number;
    totalRevenue?: number;
    totalRevenuePending?: number;
    userGrowth?: string;
    vendorGrowth?: string;
    bookingGrowth?: string;
    revenueGrowth?: string;
    revenuePendingGrowth?: string;
  }>({});
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const data = await fetch("/api/dashboard/stats").then((res) =>
          res.json()
        );

        setStats(data);
      } catch (error) {
        if (error instanceof Error) {
          toast({
            message: error.message || "Failed to fetch dashboard stats",
            type: "error",
          });
        }
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [toast]);

  const statItems: StatItem[] = [
    {
      id: 1,
      name: "Total Users",
      value: stats?.totalUsers?.toString() || "0",
      icon: Users,
      change: stats?.userGrowth || "+0%",
      changeType: "positive",
    },
    {
      id: 2,
      name: "Total Vendors",
      value: stats?.totalVendors?.toString() || "0",
      icon: Briefcase,
      change: stats?.vendorGrowth || "+0%",
      changeType: "positive",
    },
    {
      id: 3,
      name: "Total Bookings",
      value: stats?.totalBookings?.toString() || "0",
      icon: Calendar,
      change: stats?.bookingGrowth || "+0%",
      changeType: "positive",
    },
    {
      id: 4,
      name: "Revenue",
      value: `RWF${stats?.totalRevenue?.toLocaleString() || "0"}`,
      icon: DollarSign,
      change: stats?.revenueGrowth || "+0%",
      changeType: "positive",
    },
    {
      id: 5,
      name: "Pending Revenue",
      value: `RWF${stats?.totalRevenuePending?.toLocaleString() || "0"}`,
      icon: DollarSign,
      change: stats?.revenuePendingGrowth || "+0%",
      changeType: "positive",
    },
  ];

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((id) => (
          <Skeleton key={id} className="h-32 rounded-lg" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
      {statItems.map((stat, index) => (
        <motion.div
          key={stat.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className="bg-white overflow-hidden shadow rounded-lg dark:bg-gray-800"
        >
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <stat.icon
                  className="h-6 w-6 text-gray-400"
                  aria-hidden="true"
                />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate dark:text-gray-400">
                    {stat.name}
                  </dt>
                  <dd>
                    <div className="text-lg font-medium text-gray-900 dark:text-white">
                      {stat.value}
                    </div>
                  </dd>
                </dl>
              </div>
            </div>
            <div className="mt-4">
              <span
                className={`text-sm font-medium ${
                  stat.changeType === "positive"
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              >
                {stat.change}
              </span>{" "}
              <span className="text-sm text-gray-500 dark:text-gray-400">
                from last month
              </span>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
};

export default StatsOverview;
