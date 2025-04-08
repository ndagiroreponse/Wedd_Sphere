"use client";

import React from "react";
import Card from "@/components/ui/cards/Card";
import { HeartPulse } from "lucide-react";
import CustomBarChart from "@/components/ui/charts/CustomBarChart";

const PlatformHealth = () => {
  const data = [
    { name: "API", uptime: 99.9, response: 120 },
    { name: "Database", uptime: 99.5, response: 45 },
    { name: "Auth", uptime: 99.8, response: 80 },
    { name: "Storage", uptime: 99.7, response: 65 },
  ];

  return (
    <Card title="Platform Health" icon={<HeartPulse className="h-5 w-5" />}>
      <CustomBarChart
        data={data}
        bars={[
          { dataKey: "uptime", color: "#3b82f6", name: "Uptime (%)" },
          { dataKey: "response", color: "#10b981", name: "Response (ms)" },
        ]}
        xAxisKey="name"
      />
    </Card>
  );
};

export default PlatformHealth;
