"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Calendar,
  MessageSquare,
  Star,
  DollarSign,
  BookOpen,
  Clock,
} from "lucide-react";
import { useToast } from "@/components/toast-provider";

// Define types for our stats and changes
type ChangeData = {
  value: string;
  type: "positive" | "negative" | "neutral";
};

type StatsData = {
  upcomingBookings: number;
  pendingBookings: number;
  newMessages: number;
  averageRating: string;
  monthlyRevenue: number;
  reviewsCount: number;
  totalBookings: number;
  loading: boolean;
  changes?: {
    upcomingBookings: ChangeData;
    pendingBookings: ChangeData;
    newMessages: ChangeData;
    averageRating: ChangeData;
    monthlyRevenue: ChangeData;
    totalBookings: ChangeData;
    [key: string]: ChangeData;
  };
};

// Define type for stat items
type StatItem = {
  id: number;
  name: string;
  value: number | string;
  change: string;
  changeType: "positive" | "negative" | "neutral";
  icon: React.ElementType;
};

const VendorStats = () => {
  const [stats, setStats] = useState<StatsData>({
    upcomingBookings: 0,
    pendingBookings: 0,
    newMessages: 0,
    averageRating: "0",
    monthlyRevenue: 0,
    reviewsCount: 0,
    totalBookings: 0,
    loading: true,
    changes: {
      upcomingBookings: { value: "0%", type: "neutral" },
      pendingBookings: { value: "0%", type: "neutral" },
      newMessages: { value: "0%", type: "neutral" },
      averageRating: { value: "0%", type: "neutral" },
      monthlyRevenue: { value: "0%", type: "neutral" },
      totalBookings: { value: "0%", type: "neutral" },
    },
  });
  const { toast } = useToast();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch("/api/vendor/stats");
        if (!response.ok) throw new Error("Failed to fetch stats");
        const { data } = await response.json();

        setStats({
          upcomingBookings: data.upcomingBookings,
          pendingBookings: data.pendingBookings,
          newMessages: data.newMessages,
          averageRating: data.averageRating,
          monthlyRevenue: data.monthlyRevenue,
          reviewsCount: data.reviewsCount,
          totalBookings: data.totalBookings,
          loading: false,
          changes: data.changes || {
            upcomingBookings: { value: "0%", type: "neutral" },
            pendingBookings: { value: "0%", type: "neutral" },
            newMessages: { value: "0%", type: "neutral" },
            averageRating: { value: "0%", type: "neutral" },
            monthlyRevenue: { value: "0%", type: "neutral" },
            totalBookings: { value: "0%", type: "neutral" },
          },
        });
      } catch (error) {
        toast({
          message:
            error instanceof Error ? error.message : "Failed to load stats",
          type: "error",
        });
        setStats((prev) => ({ ...prev, loading: false }));
      }
    };

    fetchStats();
  }, [toast]);

  if (stats.loading) {
    return (
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((id) => (
          <div
            key={id}
            className="bg-white dark:bg-gray-800 shadow rounded-lg p-5 h-32 animate-pulse"
          ></div>
        ))}
      </div>
    );
  }

  const getChangeDisplay = (statName: string): string => {
    if (!stats.changes || !stats.changes[statName]) return "0%";
    return stats.changes[statName].value || "0%";
  };

  const getChangeType = (
    statName: string
  ): "positive" | "negative" | "neutral" => {
    if (!stats.changes || !stats.changes[statName]) return "neutral";
    return stats.changes[statName].type || "neutral";
  };

  const statItems: StatItem[] = [
    {
      id: 1,
      name: "Upcoming Bookings",
      value: stats.upcomingBookings,
      change: getChangeDisplay("upcomingBookings"),
      changeType: getChangeType("upcomingBookings"),
      icon: Calendar,
    },
    {
      id: 2,
      name: "Pending Bookings",
      value: stats.pendingBookings,
      change: getChangeDisplay("pendingBookings"),
      changeType: getChangeType("pendingBookings"),
      icon: Clock,
    },
    {
      id: 3,
      name: "Total Bookings",
      value: stats.totalBookings,
      change: getChangeDisplay("totalBookings"),
      changeType: getChangeType("totalBookings"),
      icon: BookOpen,
    },
    {
      id: 4,
      name: "New Messages",
      value: stats.newMessages,
      change: getChangeDisplay("newMessages"),
      changeType: getChangeType("newMessages"),
      icon: MessageSquare,
    },
    {
      id: 5,
      name: "Average Rating",
      value: `${stats.averageRating} (${stats.reviewsCount} reviews)`,
      change: getChangeDisplay("averageRating"),
      changeType: getChangeType("averageRating"),
      icon: Star,
    },
    {
      id: 6,
      name: "Monthly Revenue",
      value: `$${stats.monthlyRevenue.toLocaleString()}`,
      change: getChangeDisplay("monthlyRevenue"),
      changeType: getChangeType("monthlyRevenue"),
      icon: DollarSign,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
                    : stat.changeType === "negative"
                    ? "text-red-600"
                    : "text-gray-500"
                }`}
              >
                {stat.change}
              </span>{" "}
              <span className="text-sm text-gray-500 dark:text-gray-400">
                from last week
              </span>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
};

export default VendorStats;
