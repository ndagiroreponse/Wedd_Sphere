"use client";

import { Card } from "@/components/ui/card";
import {
  Area,
  AreaChart as RechartsAreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useEffect, useState } from "react";
import { useToast } from "@/components/toast-provider";

interface MonthlyGrowthItem {
  month: string;
  count: number;
}

export function PlatformAnalytics() {
  const [data, setData] = useState([]);
  const { toast } = useToast();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch("/api/admin/reports");
        if (!response.ok) throw new Error("Failed to fetch analytics data");
        const { data } = await response.json();

        // Transform the monthly growth data for the chart
        const chartData = data.monthlyGrowth.map((item: MonthlyGrowthItem) => ({
          name: new Date(item.month).toLocaleString("default", {
            month: "short",
          }),
          value: item.count,
        }));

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
      <h3 className="text-lg font-medium">Platform Growth</h3>
      <div className="h-80 mt-4">
        {data && data.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <RechartsAreaChart
              data={data}
              margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#8884d8" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="name" />
              <YAxis />
              <CartesianGrid strokeDasharray="3 3" />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#8884d8"
                fillOpacity={1}
                fill="url(#colorValue)"
                animationDuration={1500}
              />
            </RechartsAreaChart>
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
