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

export function UserGrowthChart() {
  const data = [
    { name: "Jan", customers: 400, vendors: 100 },
    { name: "Feb", customers: 600, vendors: 120 },
    { name: "Mar", customers: 800, vendors: 150 },
    { name: "Apr", customers: 1000, vendors: 180 },
    { name: "May", customers: 1200, vendors: 200 },
    { name: "Jun", customers: 1500, vendors: 220 },
    { name: "Jul", customers: 1800, vendors: 250 },
  ];

  return (
    <Card className="p-6">
      <h3 className="text-lg font-medium">User Growth</h3>
      <div className="h-80 mt-4">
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
      </div>
    </Card>
  );
}
