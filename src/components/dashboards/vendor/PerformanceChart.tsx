import React from "react";
import Card from "@/components/ui/cards/Card";
import { TrendingUp } from "lucide-react";
import CustomBarChart from "@/components/ui/charts/CustomBarChart";

const performanceData = [
  { month: "Jan", views: 120, bookings: 5, revenue: 2500 },
  { month: "Feb", views: 190, bookings: 8, revenue: 4000 },
  { month: "Mar", views: 150, bookings: 6, revenue: 3000 },
  { month: "Apr", views: 210, bookings: 10, revenue: 5000 },
  { month: "May", views: 280, bookings: 12, revenue: 6000 },
  { month: "Jun", views: 320, bookings: 15, revenue: 7500 },
];

const PerformanceChart = () => {
  return (
    <Card
      title="Performance Overview"
      icon={<TrendingUp className="h-5 w-5" />}
    >
      <CustomBarChart
        data={performanceData}
        bars={[
          { dataKey: "views", color: "#3b82f6", name: "Views" },
          { dataKey: "bookings", color: "#10b981", name: "Bookings" },
          { dataKey: "revenue", color: "#f59e0b", name: "Revenue ($)" },
        ]}
        xAxisKey="month"
      />
    </Card>
  );
};

export default PerformanceChart;
