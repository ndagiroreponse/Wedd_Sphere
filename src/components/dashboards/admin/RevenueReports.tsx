"use client";

import { Card } from "@/components/ui/card";
import {
  Bar,
  BarChart as RechartsBarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useEffect, useState } from "react";
import { useToast } from "@/components/toast-provider";

interface RevenueByCategoryItem {
  category: string;
  revenue: number;
}

export function RevenueReports() {
  const [data, setData] = useState([]);
  const { toast } = useToast();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch("/api/admin/reports");
        if (!response.ok) throw new Error("Failed to fetch revenue data");
        const { data } = await response.json();

        // Transform the revenue by category data for the chart
        const chartData = data.revenueByCategory.map(
          (item: RevenueByCategoryItem) => ({
            name: item.category,
            value: item.revenue,
          })
        );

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
      <h3 className="text-lg font-medium">Revenue by Category</h3>
      <div className="h-80 mt-4">
        {data.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <RechartsBarChart
              data={data}
              margin={{
                top: 5,
                right: 30,
                left: 20,
                bottom: 5,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar
                dataKey="value"
                fill="#8884d8"
                animationDuration={1500}
                animationBegin={0}
              />
            </RechartsBarChart>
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
