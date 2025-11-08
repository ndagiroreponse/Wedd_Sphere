"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  CheckCircle,
  Clock,
  AlertCircle,
  Calendar,
  Star,
  TrendingUp,
  Target,
  Award,
  Zap,
  BarChart3,
  PieChart,
  Activity,
} from "lucide-react";
import { useToast } from "@/components/toast-provider";
import { useSession } from "next-auth/react";

interface categoryStatsData {
  total: number;
  completed: number;
  overdue: number;
  completion: number;
}

interface priorityStatsData {
  total: number;
  completed: number;
  completion: number;
}
interface ChecklistItem {
  id: string;
  title: string;
  isCompleted: boolean;
  dueDate?: string | null;
  category?: string;
  priority?: "LOW" | "MEDIUM" | "HIGH";
}

interface ChecklistData {
  id: string;
  title: string;
  description?: string;
  items: ChecklistItem[];
  category?: string;
  priority?: "LOW" | "MEDIUM" | "HIGH";
  isImportant?: boolean;
  dueDate?: string | null;
  isCompleted: boolean;
  createdAt: string;
}

interface ChecklistStatsData {
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  overdueTasks: number;
  importantTasks: number;
  completionRate: number;
  categoryStats: Record<
    string,
    {
      total: number;
      completed: number;
      overdue: number;
      completion: number;
    }
  >;
  priorityStats: Record<
    string,
    {
      total: number;
      completed: number;
      completion: number;
    }
  >;
  recentActivity: number;
  upcomingDeadlines: number;
}

const categoryConfig = {
  photography: {
    icon: "📸",
    name: "Photography",
    color: "from-purple-500 to-[#EED7C4]",
  },
  catering: {
    icon: "🍽️",
    name: "Catering",
    color: "from-orange-500 to-red-500",
  },
  venue: { icon: "🏛️", name: "Venue", color: "from-blue-500 to-cyan-500" },
  flowers: { icon: "🌸", name: "Flowers", color: "from-[#EED7C4] to-rose-500" },
  music: { icon: "🎵", name: "Music", color: "from-green-500 to-emerald-500" },
  decor: { icon: "🎨", name: "Decor", color: "from-yellow-500 to-orange-500" },
  transportation: {
    icon: "🚗",
    name: "Transportation",
    color: "from-gray-500 to-slate-500",
  },
  attire: {
    icon: "👗",
    name: "Attire",
    color: "from-indigo-500 to-purple-500",
  },
  default: { icon: "📋", name: "General", color: "from-gray-400 to-gray-600" },
};

const priorityConfig = {
  HIGH: {
    color: "from-red-500 to-[#EED7C4]",
    bg: "bg-red-50",
    text: "text-red-700",
  },
  MEDIUM: {
    color: "from-yellow-500 to-orange-500",
    bg: "bg-yellow-50",
    text: "text-yellow-700",
  },
  LOW: {
    color: "from-green-500 to-emerald-500",
    bg: "bg-green-50",
    text: "text-green-700",
  },
};

export function ChecklistStats() {
  const [stats, setStats] = useState<ChecklistStatsData>({
    totalTasks: 0,
    completedTasks: 0,
    inProgressTasks: 0,
    overdueTasks: 0,
    importantTasks: 0,
    completionRate: 0,
    categoryStats: {},
    priorityStats: {},
    recentActivity: 0,
    upcomingDeadlines: 0,
  });
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<
    "overview" | "categories" | "priorities"
  >("overview");
  const [animationKey, setAnimationKey] = useState(0);
  const { toast } = useToast();
  const { status } = useSession();

  const calculateStats = (data: ChecklistData[]) => {
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    // Flatten all items from all checklists
    const allItems = data.flatMap((checklist) =>
      checklist.items.map((item) => ({
        ...item,
        checklistCategory: checklist.category,
        checklistPriority: checklist.priority,
        checklistImportant: checklist.isImportant,
        checklistCreatedAt: checklist.createdAt,
      }))
    );

    const totalTasks = allItems.length;
    const completedTasks = allItems.filter((item) => item.isCompleted).length;
    const overdueTasks = allItems.filter(
      (item) =>
        !item.isCompleted && item.dueDate && new Date(item.dueDate) < now
    ).length;
    const inProgressTasks = totalTasks - completedTasks - overdueTasks;
    const importantTasks = allItems.filter(
      (item) => item.checklistImportant
    ).length;
    const completionRate =
      totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

    // Calculate recent activity (items created in last week)
    const recentActivity = data.filter(
      (checklist) => new Date(checklist.createdAt) > weekAgo
    ).length;

    // Calculate upcoming deadlines
    const upcomingDeadlines = allItems.filter(
      (item) =>
        !item.isCompleted &&
        item.dueDate &&
        new Date(item.dueDate) > now &&
        new Date(item.dueDate) <= weekFromNow
    ).length;

    // Category statistics
    const categoryStats: Record<string, categoryStatsData> = {};
    Object.keys(categoryConfig).forEach((category) => {
      const categoryItems = allItems.filter(
        (item) => (item.checklistCategory || "default") === category
      );
      if (categoryItems.length > 0) {
        const completed = categoryItems.filter(
          (item) => item.isCompleted
        ).length;
        const overdue = categoryItems.filter(
          (item) =>
            !item.isCompleted && item.dueDate && new Date(item.dueDate) < now
        ).length;

        categoryStats[category] = {
          total: categoryItems.length,
          completed,
          overdue,
          completion:
            categoryItems.length > 0
              ? (completed / categoryItems.length) * 100
              : 0,
        };
      }
    });

    // Priority statistics
    const priorityStats: Record<string, priorityStatsData> = {};
    ["HIGH", "MEDIUM", "LOW"].forEach((priority) => {
      const priorityItems = allItems.filter(
        (item) => (item.checklistPriority || "MEDIUM") === priority
      );
      if (priorityItems.length > 0) {
        const completed = priorityItems.filter(
          (item) => item.isCompleted
        ).length;
        priorityStats[priority] = {
          total: priorityItems.length,
          completed,
          completion:
            priorityItems.length > 0
              ? (completed / priorityItems.length) * 100
              : 0,
        };
      }
    });

    return {
      totalTasks,
      completedTasks,
      inProgressTasks,
      overdueTasks,
      importantTasks,
      completionRate,
      categoryStats,
      priorityStats,
      recentActivity,
      upcomingDeadlines,
    };
  };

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

        const calculatedStats = calculateStats(data);
        setStats(calculatedStats);
        setAnimationKey((prev) => prev + 1);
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

  const mainStats = [
    {
      title: "Total Tasks",
      value: stats.totalTasks,
      icon: <Calendar className="h-6 w-6" />,
      color: "from-blue-500 to-cyan-500",
      change: `+${stats.recentActivity}`,
      changeLabel: "this week",
    },
    {
      title: "Completed",
      value: stats.completedTasks,
      icon: <CheckCircle className="h-6 w-6" />,
      color: "from-green-500 to-emerald-500",
      change: `${Math.round(stats.completionRate)}%`,
      changeLabel: "completion rate",
    },
    {
      title: "In Progress",
      value: stats.inProgressTasks,
      icon: <Clock className="h-6 w-6" />,
      color: "from-yellow-500 to-orange-500",
      change: `${stats.upcomingDeadlines}`,
      changeLabel: "due this week",
    },
    {
      title: "Overdue",
      value: stats.overdueTasks,
      icon: <AlertCircle className="h-6 w-6" />,
      color: "from-red-500 to-[#EED7C4]",
      change: stats.overdueTasks > 0 ? "⚠️" : "✅",
      changeLabel: stats.overdueTasks > 0 ? "needs attention" : "all on track",
    },
  ];

  const renderOverviewCards = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {mainStats.map((stat, index) => (
        <motion.div
          key={`${stat.title}-${animationKey}`}
          initial={{ opacity: 0, y: 20, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{
            delay: index * 0.1,
            duration: 0.5,
            type: "spring",
            stiffness: 100,
          }}
          whileHover={{
            scale: 1.05,
            boxShadow:
              "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
          }}
          className="group"
        >
          <Card className="overflow-hidden border-0 shadow-lg">
            <div className={`h-2 bg-gradient-to-r ${stat.color}`} />
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                {stat.title}
              </CardTitle>
              <motion.div
                className={`text-white p-2 rounded-lg bg-gradient-to-r ${stat.color}`}
                whileHover={{ rotate: 5, scale: 1.1 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                {stat.icon}
              </motion.div>
            </CardHeader>
            <CardContent>
              <motion.div
                className="text-3xl font-bold text-gray-900 mb-2"
                key={`${stat.value}-${animationKey}`}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{
                  delay: index * 0.1 + 0.3,
                  type: "spring",
                  stiffness: 200,
                }}
              >
                {loading ? (
                  <div className="h-8 w-16 bg-gray-200 rounded animate-pulse" />
                ) : (
                  stat.value
                )}
              </motion.div>
              {!loading && (
                <motion.div
                  className="flex items-center text-sm text-gray-500"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: index * 0.1 + 0.5 }}
                >
                  <span className="font-medium mr-1">{stat.change}</span>
                  <span>{stat.changeLabel}</span>
                </motion.div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );

  const renderCategoryStats = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Object.entries(stats.categoryStats).map(([category, data], index) => {
        const config =
          categoryConfig[category as keyof typeof categoryConfig] ||
          categoryConfig.default;
        return (
          <motion.div
            key={`${category}-${animationKey}`}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ scale: 1.02 }}
          >
            <Card className="overflow-hidden">
              <div className={`h-2 bg-gradient-to-r ${config.color}`} />
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="text-2xl">{config.icon}</span>
                    <CardTitle className="text-lg">{config.name}</CardTitle>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold">
                      {data.completed}/{data.total}
                    </div>
                    <div className="text-sm text-gray-500">completed</div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span>Progress</span>
                    <span className="font-medium">
                      {Math.round(data.completion)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <motion.div
                      className={`h-2 rounded-full bg-gradient-to-r ${config.color}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${data.completion}%` }}
                      transition={{ delay: index * 0.1 + 0.5, duration: 0.8 }}
                    />
                  </div>
                  {data.overdue > 0 && (
                    <div className="flex items-center text-sm text-red-600">
                      <AlertCircle className="h-4 w-4 mr-1" />
                      <span>{data.overdue} overdue</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );

  const renderPriorityStats = () => (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {Object.entries(stats.priorityStats).map(([priority, data], index) => {
        const config = priorityConfig[priority as keyof typeof priorityConfig];
        return (
          <motion.div
            key={`${priority}-${animationKey}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.15 }}
            whileHover={{ scale: 1.03 }}
          >
            <Card
              className={`overflow-hidden ${config.bg} border-l-4 border-l-current`}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className={`text-lg ${config.text}`}>
                    {priority} Priority
                  </CardTitle>
                  <div
                    className={`p-2 rounded-lg bg-gradient-to-r ${config.color}`}
                  >
                    {priority === "HIGH" ? (
                      <Zap className="h-5 w-5 text-white" />
                    ) : priority === "MEDIUM" ? (
                      <Target className="h-5 w-5 text-white" />
                    ) : (
                      <Award className="h-5 w-5 text-white" />
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Tasks</span>
                    <span className="text-xl font-bold">{data.total}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Completed</span>
                    <span className="text-xl font-bold text-green-600">
                      {data.completed}
                    </span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Completion Rate</span>
                      <span className="font-medium">
                        {Math.round(data.completion)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <motion.div
                        className={`h-2 rounded-full bg-gradient-to-r ${config.color}`}
                        initial={{ width: 0 }}
                        animate={{ width: `${data.completion}%` }}
                        transition={{
                          delay: index * 0.15 + 0.5,
                          duration: 0.8,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );

  const renderViewToggle = () => (
    <div className="flex items-center justify-center mb-8">
      <div className="flex bg-gray-100 rounded-lg p-1">
        {[
          {
            key: "overview",
            label: "Overview",
            icon: <BarChart3 className="h-4 w-4" />,
          },
          {
            key: "categories",
            label: "Categories",
            icon: <PieChart className="h-4 w-4" />,
          },
          {
            key: "priorities",
            label: "Priorities",
            icon: <Activity className="h-4 w-4" />,
          },
        ].map((view) => (
          <motion.button
            key={view.key}
            onClick={() => setViewMode(view.key as typeof viewMode)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
              viewMode === view.key
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-600 hover:text-gray-900"
            }`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {view.icon}
            <span>{view.label}</span>
          </motion.button>
        ))}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="pb-2">
                <div className="flex justify-between items-center">
                  <div className="h-4 bg-gray-200 rounded w-20"></div>
                  <div className="h-8 w-8 bg-gray-200 rounded-lg"></div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-8 bg-gray-200 rounded w-16 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-24"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {renderViewToggle()}

      <AnimatePresence mode="wait">
        <motion.div
          key={viewMode}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          {viewMode === "overview" && renderOverviewCards()}
          {viewMode === "categories" && renderCategoryStats()}
          {viewMode === "priorities" && renderPriorityStats()}
        </motion.div>
      </AnimatePresence>

      {/* Quick insights */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8"
      >
        <Card className="bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <TrendingUp className="h-8 w-8 text-blue-600" />
              <div>
                <p className="text-sm text-blue-600 font-medium">
                  Recent Activity
                </p>
                <p className="text-xl font-bold text-blue-800">
                  {stats.recentActivity} new tasks
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <Star className="h-8 w-8 text-yellow-600" />
              <div>
                <p className="text-sm text-yellow-600 font-medium">
                  Important Tasks
                </p>
                <p className="text-xl font-bold text-yellow-800">
                  {stats.importantTasks} priority items
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <Clock className="h-8 w-8 text-purple-600" />
              <div>
                <p className="text-sm text-purple-600 font-medium">
                  Upcoming Deadlines
                </p>
                <p className="text-xl font-bold text-purple-800">
                  {stats.upcomingDeadlines} this week
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
