"use client";

import { Card } from "@/components/ui/card";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart as RechartsLineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useEffect, useState } from "react";
import { useToast } from "@/components/toast-provider";

interface UserGrowthItem {
  month: string;
  customers: number;
  vendors: number;
}

export function UserGrowthChart() {
  const [data, setData] = useState([]);
  const { toast } = useToast();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch("/api/admin/reports");
        if (!response.ok) throw new Error("Failed to fetch user growth data");
        const { data } = await response.json();

        // Transform the user growth data for the chart
        const chartData = data.userGrowth.map((item: UserGrowthItem) => ({
          name: new Date(item.month).toLocaleString("default", {
            month: "short",
          }),
          customers: item.customers,
          vendors: item.vendors,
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
      <h3 className="text-lg font-medium">User Growth</h3>
      <div className="h-80 mt-4">
        {data.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <RechartsLineChart
              data={data}
              margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="customers"
                stroke="#8884d8"
                activeDot={{ r: 8 }}
                animationDuration={1500}
              />
              <Line
                type="monotone"
                dataKey="vendors"
                stroke="#82ca9d"
                animationDuration={1500}
              />
            </RechartsLineChart>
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
