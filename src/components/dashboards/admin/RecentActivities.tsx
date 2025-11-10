"use client";
import React, { useState, useEffect } from "react";
import {
  Activity,
  Clock,
  User,
  Calendar,
  Mail,
  Star,
  Loader2,
  CreditCard,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import Card from "@/components/ui/cards/Card";
import { useToast } from "@/components/toast-provider";

type ActivityItem = {
  id: string;
  type: string;
  title: string;
  user: string;
  time: string;
  category: string;
  details?: unknown;
};

const RecentActivities = () => {
  const [allActivities, setAllActivities] = useState<ActivityItem[]>([]);
  const [filteredActivities, setFilteredActivities] = useState<ActivityItem[]>(
    []
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { toast } = useToast();

  const [pagination, setPagination] = useState({ page: 1, limit: 5 });
  const [filter, setFilter] = useState<{
    type: string | null;
    timeRange: number;
  }>({
    type: null,
    timeRange: 7,
  });

  // Fetch once
  useEffect(() => {
    const fetchActivities = async () => {
      try {
        setIsLoading(true);
        const response = await fetch("/api/dashboard/activities");

        if (!response.ok) throw new Error("Failed to fetch activities");

        const data = await response.json();
        setAllActivities(data.activities);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
        if (err instanceof Error) {
          toast({
            message: err.message,
            type: "error",
          });
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchActivities();
  }, [filter, toast]);

  // Filter + paginate
  useEffect(() => {
    const now = new Date();
    const cutoff = new Date(now);
    cutoff.setDate(now.getDate() - filter.timeRange);

    let filtered = [...allActivities];
    if (filter.type) {
      filtered = filtered.filter((a) => a.category === filter.type);
    }
    filtered = filtered.filter((a) => new Date(a.time) >= cutoff);

    const start = (pagination.page - 1) * pagination.limit;
    const end = start + pagination.limit;
    setFilteredActivities(filtered.slice(start, end));
  }, [allActivities, filter, pagination]);

  const totalPages = Math.ceil(
    allActivities.filter((a) => {
      const inType = !filter.type || a.type === filter.type;
      const inTime =
        new Date(a.time) >=
        new Date(new Date().setDate(new Date().getDate() - filter.timeRange));
      return inType && inTime;
    }).length / pagination.limit
  );

  const getActivityIcon = (category: string) => {
    switch (category) {
      case "user":
        return <User className="h-5 w-5 text-purple-500" />;
      case "booking":
        return <Calendar className="h-5 w-5 text-green-500" />;
      case "message":
        return <Mail className="h-5 w-5 text-yellow-500" />;
      case "review":
        return <Star className="h-5 w-5 text-orange-500" />;
      case "payment":
        return <CreditCard className="h-5 w-5 text-emerald-500" />;
      default:
        return <Activity className="h-5 w-5 text-blue-500" />;
    }
  };

  const formatRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return "just now";
    if (diffInSeconds < 3600)
      return `${Math.floor(diffInSeconds / 60)} minute(s) ago`;
    if (diffInSeconds < 86400)
      return `${Math.floor(diffInSeconds / 3600)} hour(s) ago`;
    return `${Math.floor(diffInSeconds / 86400)} day(s) ago`;
  };

  const handlePageChange = (newPage: number) => {
    if (newPage > 0 && newPage <= totalPages) {
      setPagination((prev) => ({ ...prev, page: newPage }));
    }
  };

  const handleFilterChange = (type: string | null) => {
    setFilter((prev) => ({ ...prev, type }));
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handleTimeRangeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFilter((prev) => ({ ...prev, timeRange: parseInt(e.target.value) }));
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  return (
    <Card title="Recent Activities" icon={<Clock className="h-5 w-5" />}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { label: "All", value: null },
            {
              label: "Users",
              value: "user",
              icon: <User className="mr-1 h-3 w-3 inline" />,
            },
            {
              label: "Bookings",
              value: "booking",
              icon: <Calendar className="mr-1 h-3 w-3 inline" />,
            },
            {
              label: "Reviews",
              value: "review",
              icon: <CreditCard className="mr-1 h-3 w-3 inline" />,
            },
          ].map((item) => (
            <button
              key={item.label}
              onClick={() => handleFilterChange(item.value)}
              className={`rounded-full px-3 py-1 text-xs ${
                filter.type === item.value
                  ? `bg-${item.value ?? "blue"}-100 text-${
                      item.value ?? "blue"
                    }-700 dark:bg-${item.value ?? "blue"}-900 dark:text-${
                      item.value ?? "blue"
                    }-300`
                  : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300"
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </div>
        <div className="flex items-center">
          <select
            value={filter.timeRange}
            onChange={handleTimeRangeChange}
            className="text-xs rounded border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-1"
          >
            <option value="1">Last 24 hours</option>
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 3 months</option>
          </select>
        </div>
      </div>

      <div className="space-y-4">
        {isLoading ? (
          <div className="flex justify-center items-center py-6">
            <Loader2 className="h-6 w-6 animate-spin text-gray-500" />
          </div>
        ) : error ? (
          <div className="text-center text-red-500 py-4">{error}</div>
        ) : filteredActivities.length === 0 ? (
          <div className="text-center text-gray-500 py-4">
            No activities found
          </div>
        ) : (
          filteredActivities.map((activity) => (
            <div key={activity.id} className="flex items-start">
              <div className="flex-shrink-0 mt-1">
                {getActivityIcon(activity.category)}
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  {activity.title}
                </p>
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  {activity.user}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {formatRelativeTime(activity.time)}
                </p>
              </div>
            </div>
          ))
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center space-x-2 pt-4">
            <button
              onClick={() => handlePageChange(pagination.page - 1)}
              disabled={pagination.page === 1}
              className={`rounded p-1 ${
                pagination.page === 1
                  ? "text-gray-400 cursor-not-allowed"
                  : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
              }`}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <span className="text-xs text-gray-600 dark:text-gray-400">
              Page {pagination.page} of {totalPages}
            </span>

            <button
              onClick={() => handlePageChange(pagination.page + 1)}
              disabled={pagination.page === totalPages}
              className={`rounded p-1 ${
                pagination.page === totalPages
                  ? "text-gray-400 cursor-not-allowed"
                  : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
              }`}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </Card>
  );
};

export default RecentActivities;
