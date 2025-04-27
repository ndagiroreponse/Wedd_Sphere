"use client";

import React, { useEffect, useState } from "react";
import Card from "@/components/ui/cards/Card";
import { TrendingUp } from "lucide-react";
import CustomBarChart from "@/components/ui/charts/CustomBarChart";
import axios from "axios";

type PerformanceData = {
  month: string;
  views: number;
  bookings: number;
  revenue: number;
};

const PerformanceChart = () => {
  const [data, setData] = useState<PerformanceData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPerformance = async () => {
      try {
        const res = await axios.get("/api/vendor/performance");
        if (res.data.success) {
          setData(res.data.data);
        }
      } catch (error) {
        console.error("Failed to fetch performance data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPerformance();
  }, []);

  return (
    <Card
      title="Performance Overview"
      icon={<TrendingUp className="h-5 w-5" />}
    >
      {loading ? (
        <p>Loading...</p>
      ) : (
        <CustomBarChart
          data={data}
          bars={[
            { dataKey: "views", color: "#3b82f6", name: "Views" },
            { dataKey: "bookings", color: "#10b981", name: "Bookings" },
            { dataKey: "revenue", color: "#f59e0b", name: "Revenue ($)" },
          ]}
          xAxisKey="month"
        />
      )}
    </Card>
  );
};

export default PerformanceChart;
