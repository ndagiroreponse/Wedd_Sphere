"use client";

import React from "react";
import Card from "@/components/ui/cards/Card";
import { Users } from "lucide-react";
import CustomLineChart from "@/components/ui/charts/CustomLineChart";

const UserRegistrationsChart = () => {
  const data = [
    { month: "Jan", users: 120, vendors: 45 },
    { month: "Feb", users: 190, vendors: 60 },
    { month: "Mar", users: 150, vendors: 50 },
    { month: "Apr", users: 210, vendors: 70 },
    { month: "May", users: 280, vendors: 90 },
    { month: "Jun", users: 320, vendors: 110 },
  ];

  return (
    <Card title="User Registrations" icon={<Users className="h-5 w-5" />}>
      <CustomLineChart
        data={data}
        lines={[
          { dataKey: "users", color: "#3b82f6", name: "Users" },
          { dataKey: "vendors", color: "#10b981", name: "Vendors" },
        ]}
        xAxisKey="month"
      />
    </Card>
  );
};

export default UserRegistrationsChart;
