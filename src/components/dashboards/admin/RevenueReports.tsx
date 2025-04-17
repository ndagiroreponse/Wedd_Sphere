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

export function RevenueReports() {
  const data = [
    { name: "Venues", value: 4000 },
    { name: "Photographers", value: 3000 },
    { name: "Catering", value: 2000 },
    { name: "Florists", value: 2780 },
    { name: "Music", value: 1890 },
    { name: "Planners", value: 2390 },
  ];

  return (
    <Card className="p-6">
      <h3 className="text-lg font-medium">Revenue by Category</h3>
      <div className="h-80 mt-4">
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
      </div>
    </Card>
  );
}
