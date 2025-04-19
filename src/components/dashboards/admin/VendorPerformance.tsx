"use client";

import { Card } from "@/components/ui/card";
import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart as RechartsRadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { useEffect, useState } from "react";
import { useToast } from "@/components/toast-provider";
import { VendorWithRelations } from "@/types";

export function VendorPerformance() {
  const [data, setData] = useState<{ category: string; value: number }[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch("/api/admin/reports");
        if (!response.ok)
          throw new Error("Failed to fetch vendor performance data");
        const { data } = await response.json();

        // Calculate average metrics for the radar chart
        const avgRating =
          data.vendorPerformance.reduce(
            (sum: number, vendor: VendorWithRelations) =>
              sum + (vendor.rating || 0),
            0
          ) / data.vendorPerformance.length;

        const avgReviews =
          data.vendorPerformance.reduce(
            (sum: number, vendor: VendorWithRelations) =>
              sum + (vendor.reviewCount || 0),
            0
          ) / data.vendorPerformance.length;

        const avgBookings =
          data.vendorPerformance.reduce(
            (sum: number, vendor: VendorWithRelations) =>
              sum + (vendor.bookings?.length || 0),
            0
          ) / data.vendorPerformance.length;

        const chartData = [
          { category: "Rating", value: avgRating },
          { category: "Reviews", value: avgReviews },
          { category: "Bookings", value: avgBookings },
        ];

        setData(chartData);
      } catch (error) {
        if (error instanceof Error) {
          toast({
            message: error.message,
            type: "error",
          });
        }
      }
    };

    fetchData();
  }, [toast]);

  return (
    <Card className="p-6">
      <h3 className="text-lg font-medium">Vendor Performance Metrics</h3>
      <div className="h-80 mt-4">
        {data.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <RechartsRadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
              <PolarGrid />
              <PolarAngleAxis dataKey="category" />
              <Tooltip />
              <Radar
                name="Performance"
                dataKey="value"
                stroke="#8884d8"
                fill="#8884d8"
                fillOpacity={0.6}
                animationDuration={1500}
              />
            </RechartsRadarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-full">
            Loading chart data...
          </div>
        )}
      </div>
    </Card>
  );
}
