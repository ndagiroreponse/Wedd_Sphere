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

export function VendorPerformance() {
  const data = [
    { category: "Bookings", value: 80 },
    { category: "Reviews", value: 90 },
    { category: "Response Time", value: 70 },
    { category: "Customer Satisfaction", value: 85 },
    { category: "Repeat Business", value: 75 },
  ];

  return (
    <Card className="p-6">
      <h3 className="text-lg font-medium">Vendor Performance Metrics</h3>
      <div className="h-80 mt-4">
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
      </div>
    </Card>
  );
}
