"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, Clock, AlertCircle, Calendar } from "lucide-react";
import { useEffect, useState } from "react";
import { useToast } from "@/components/toast-provider";
import { useSession } from "next-auth/react";
import { ChecklistItemType } from "@/types/checklist";

interface ChecklistStatsData {
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  overdueTasks: number;
}

export function ChecklistStats() {
  const [stats, setStats] = useState<ChecklistStatsData>({
    totalTasks: 0,
    completedTasks: 0,
    inProgressTasks: 0,
    overdueTasks: 0,
  });
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const { status } = useSession();

  useEffect(() => {
    const fetchStats = async () => {
      if (status !== "authenticated") return;

      try {
        setLoading(true);
        const response = await fetch("/api/customer/checklist");

        if (!response.ok) {
          throw new Error("Failed to fetch checklist stats");
        }

        const { data } = await response.json();

        if (!data) {
          throw new Error("No checklist data found");
        }

        // Calculate stats from checklist items
        const items = data.items || [];
        const now = new Date();

        const statsData = {
          totalTasks: items.length,
          completedTasks: items.filter(
            (item: ChecklistItemType) => item.isCompleted
          ).length,
          inProgressTasks: items.filter(
            (item: ChecklistItemType) =>
              !item.isCompleted &&
              (!item.dueDate || new Date(item.dueDate) > now)
          ).length,
          overdueTasks: items.filter(
            (item: ChecklistItemType) =>
              !item.isCompleted && item.dueDate && new Date(item.dueDate) <= now
          ).length,
        };

        setStats(statsData);
      } catch (error) {
        console.error("Error fetching checklist stats:", error);
        toast({
          message:
            error instanceof Error
              ? error.message
              : "Failed to load checklist stats",
          type: "error",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [status, toast]);

  const statsCards = [
    {
      title: "Total Tasks",
      value: stats.totalTasks.toString(),
      icon: <Calendar className="h-6 w-6" />,
      color: "text-blue-500",
      loading,
    },
    {
      title: "Completed",
      value: stats.completedTasks.toString(),
      icon: <CheckCircle className="h-6 w-6" />,
      color: "text-green-500",
      loading,
    },
    {
      title: "In Progress",
      value: stats.inProgressTasks.toString(),
      icon: <Clock className="h-6 w-6" />,
      color: "text-yellow-500",
      loading,
    },
    {
      title: "Overdue",
      value: stats.overdueTasks.toString(),
      icon: <AlertCircle className="h-6 w-6" />,
      color: "text-red-500",
      loading,
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {statsCards.map((stat, index) => (
        <motion.div
          key={stat.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
        >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <div className={stat.color}>{stat.icon}</div>
            </CardHeader>
            <CardContent className="bg-white shadow shadow-black">
              <div className="text-2xl font-bold">
                {stat.loading ? (
                  <div className="h-8 w-12 bg-gray-200 rounded animate-pulse" />
                ) : (
                  stat.value
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
