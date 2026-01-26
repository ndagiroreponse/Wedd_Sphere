"use client";

import { StatsCardsGrid } from "@/components/dashboards/shared/stats-cards";
import { Package, DollarSign, Star, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
import { Service } from "@prisma/client";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type TimeFrame = "7days" | "30days" | "90days" | "year";

interface ServiceWithTimestamp extends Service {
  createdAt: Date;
  updatedAt: Date;
}

export function ServiceStatsCards() {
  const [services, setServices] = useState<ServiceWithTimestamp[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [timeFrame, setTimeFrame] = useState<TimeFrame>("30days");
  const [previousStats, setPreviousStats] = useState({
    totalServices: 0,
    totalRevenue: 0,
    popularServices: 0,
  });

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const response = await fetch("/api/vendor/services");
        if (!response.ok) {
          throw new Error("Failed to fetch services");
        }
        const data = await response.json();
        setServices(data.data);
        calculatePreviousStats(data.data, timeFrame);
      } catch (error) {
        console.error("Error fetching services:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchServices();
  }, [timeFrame]);

  const calculatePreviousStats = (
    allServices: ServiceWithTimestamp[],
    currentTimeFrame: TimeFrame
  ) => {
    // Get current date and calculated previous date based on timeframe
    const now = new Date();
    const previousPeriodStart = new Date();
    const currentPeriodStart = new Date();

    switch (currentTimeFrame) {
      case "7days":
        currentPeriodStart.setDate(now.getDate() - 7);
        previousPeriodStart.setDate(now.getDate() - 14);
        break;
      case "30days":
        currentPeriodStart.setDate(now.getDate() - 30);
        previousPeriodStart.setDate(now.getDate() - 60);
        break;
      case "90days":
        currentPeriodStart.setDate(now.getDate() - 90);
        previousPeriodStart.setDate(now.getDate() - 180);
        break;
      case "year":
        currentPeriodStart.setFullYear(now.getFullYear() - 1);
        previousPeriodStart.setFullYear(now.getFullYear() - 2);
        break;
    }

    // Filter services for previous period
    const previousPeriodServices = allServices.filter((service) => {
      const createdAt = new Date(service.createdAt);
      return createdAt >= previousPeriodStart && createdAt < currentPeriodStart;
    });

    // Calculate previous period metrics
    const prevTotalServices = previousPeriodServices.length;
    const prevTotalRevenue = previousPeriodServices.reduce(
      (sum, service) => sum + Number(service.minPrice),
      0
    );
    const prevPopularServices = previousPeriodServices.filter(
      (service) => service.isPopular
    ).length;

    setPreviousStats({
      totalServices: prevTotalServices,
      totalRevenue: prevTotalRevenue,
      popularServices: prevPopularServices,
    });
  };

  const calculatePercentageChange = (current: number, previous: number) => {
    if (previous === 0) return current > 0 ? 100 : 0;
    return ((current - previous) / previous) * 100;
  };

  if (isLoading) {
    return <div>Loading stats...</div>;
  }

  // Filter services based on selected timeframe
  const filterServicesByTimeFrame = (services: ServiceWithTimestamp[]) => {
    const now = new Date();
    const cutoffDate = new Date();

    switch (timeFrame) {
      case "7days":
        cutoffDate.setDate(now.getDate() - 7);
        break;
      case "30days":
        cutoffDate.setDate(now.getDate() - 30);
        break;
      case "90days":
        cutoffDate.setDate(now.getDate() - 90);
        break;
      case "year":
        cutoffDate.setFullYear(now.getFullYear() - 1);
        break;
    }

    return services.filter(
      (service) => new Date(service.createdAt) >= cutoffDate
    );
  };

  const filteredServices = filterServicesByTimeFrame(services);
  const totalServices = filteredServices.length;
  const totalRevenue = filteredServices.reduce(
    (sum, service) => sum + Number(service.minPrice),
    0
  );
  const popularServices = filteredServices.filter(
    (service) => service.isPopular
  );
  const popularServicesCount = popularServices.length;

  const mostPopularService =
    popularServices.length > 0
      ? popularServices.reduce((prev, current) =>
          prev.minPrice > current.minPrice ? prev : current
        ).name
      : "No popular services";

  // Calculate percentage changes
  const servicesChange = calculatePercentageChange(
    totalServices,
    previousStats.totalServices
  );
  const revenueChange = calculatePercentageChange(
    totalRevenue,
    previousStats.totalRevenue
  );
  const popularChange = calculatePercentageChange(
    popularServicesCount,
    previousStats.popularServices
  );

  const cards = [
    {
      title: "Total Services",
      value: totalServices.toString(),
      change: servicesChange,
      icon: <Package className="h-4 w-4" />,
      color: "primary" as const,
    },
    {
      title: "Total Revenue Potential",
      value: `$${totalRevenue.toFixed(2)}`,
      change: revenueChange,
      icon: <DollarSign className="h-4 w-4" />,
      color: "success" as const,
    },
    {
      title: "Most Popular",
      value: mostPopularService,
      icon: <Star className="h-4 w-4" />,
      color: "warning" as const,
    },
    {
      title: "Popular Services",
      value: `${popularServicesCount}`,
      change: popularChange,
      icon: <TrendingUp className="h-4 w-4" />,
      color: "primary" as const,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Select
          value={timeFrame}
          onValueChange={(value) => setTimeFrame(value as TimeFrame)}
        >
          <SelectTrigger className="w-32">
            <SelectValue placeholder="Time Period" />
          </SelectTrigger>
          <SelectContent className="bg-white shadow shadow-black">
            <SelectItem value="7days">7 Days</SelectItem>
            <SelectItem value="30days">30 Days</SelectItem>
            <SelectItem value="90days">90 Days</SelectItem>
            <SelectItem value="year">1 Year</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <StatsCardsGrid cards={cards} />
    </div>
  );
}
