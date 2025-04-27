"use client";

import React, { useEffect, useState } from "react";
import Card from "@/components/ui/cards/Card";
import { DollarSign } from "lucide-react";
import PieChart from "@/components/ui/charts/PieChart";
import { useToast } from "@/components/toast-provider";

interface BookingData {
  service: {
    name: string;
    price: number;
  };
  status: string;
}

const BudgetTracker = () => {
  const [budgetData, setBudgetData] = useState<
    { name: string; value: number; color: string }[]
  >([]);
  const [totalBudget, setTotalBudget] = useState(0);
  const [totalSpent, setTotalSpent] = useState(0);
  const [totalRemaining, setTotalRemaining] = useState(0);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchBookingData = async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/customer/bookings");
        if (!response.ok) throw new Error("Failed to fetch bookings");

        const { data, totalBudget, spent, remainingBudget } =
          await response.json();

        processBookingData(data);
        setTotalBudget(totalBudget || 0);
        setTotalSpent(spent || 0);
        setTotalRemaining(remainingBudget || 0);
      } catch (error) {
        toast({
          message:
            error instanceof Error
              ? error.message
              : "Failed to load budget data",
          type: "error",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchBookingData();
  }, [toast]);

  const processBookingData = (bookings: BookingData[]) => {
    // Filter only confirmed bookings (or whatever status you consider as "spent")
    const confirmedBookings = bookings.filter(
      (booking) =>
        booking.status === "CONFIRMED" || booking.status === "COMPLETED"
    );

    // Group by service and sum amounts
    const serviceMap = new Map<string, number>();

    confirmedBookings.forEach((booking) => {
      const serviceName = booking.service.name;
      const currentTotal = serviceMap.get(serviceName) || 0;
      serviceMap.set(serviceName, currentTotal + booking.service.price);
    });

    // Convert to chart data format
    const colors = [
      "#3b82f6",
      "#10b981",
      "#f59e0b",
      "#ef4444",
      "#8b5cf6",
      "#ec4899",
      "#14b8a6",
    ];
    const chartData = Array.from(serviceMap.entries()).map(
      ([name, value], index) => ({
        name,
        value,
        color: colors[index % colors.length],
      })
    );

    setBudgetData(chartData);
  };

  if (loading) {
    return (
      <Card title="Budget Tracker" icon={<DollarSign className="h-5 w-5" />}>
        <div className="space-y-4 pb-32 lg:pb-0">
          <div className="flex justify-between">
            {[1, 2, 3].map((item) => (
              <div key={item}>
                <div className="h-4 w-20 bg-gray-200 rounded animate-pulse mb-2"></div>
                <div className="h-6 w-24 bg-gray-200 rounded animate-pulse"></div>
              </div>
            ))}
          </div>
          <div className="h-64 flex items-center justify-center">
            <div className="h-48 w-48 bg-gray-200 rounded-full animate-pulse"></div>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card title="Budget Tracker" icon={<DollarSign className="h-5 w-5" />}>
      <div className="space-y-4 pb-32 lg:pb-0">
        <div className="flex justify-between">
          <div>
            <p className="text-sm text-gray-500">Total Budget</p>
            <p className="text-lg font-semibold">
              ${totalBudget.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Spent</p>
            <p className="text-lg font-semibold">
              ${totalSpent.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Remaining</p>
            <p className="text-lg font-semibold">
              ${totalRemaining.toLocaleString()}
            </p>
          </div>
        </div>
        <div className="h-64">
          {budgetData.length > 0 ? (
            <PieChart data={budgetData} />
          ) : (
            <div className="h-full flex items-center justify-center text-gray-500">
              No budget data available
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};

export default BudgetTracker;
