"use client";

import React, { useEffect, useState } from "react";
import Card from "@/components/ui/cards/Card";
import { Users } from "lucide-react";
import CustomLineChart from "@/components/ui/charts/CustomLineChart";
import { useToast } from "@/components/toast-provider";
import { Skeleton } from "@/components/ui/skeleton";

interface RegistrationData {
  month: string;
  users: number;
  vendors: number;
}

const UserRegistrationsChart = () => {
  const [data, setData] = useState<RegistrationData[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/admin/users/registrations");
        if (!response.ok) {
          throw new Error("Failed to fetch registration data");
        }
        const result = await response.json();
        setData(result);
      } catch (error) {
        console.error("Error:", error);
        toast({
          message: error instanceof Error ? error.message : "An error occurred",
          type: "error",
        });
        // Fallback to empty data
        setData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [toast]);

  if (loading) {
    return (
      <Card title="User Registrations" icon={<Users className="h-5 w-5" />}>
        <Skeleton className="h-64 w-full" />
      </Card>
    );
  }

  return (
    <Card title="User Registrations" icon={<Users className="h-5 w-5" />}>
      <CustomLineChart
        data={data}
        lines={[
          { dataKey: "users", color: "#212121", name: "All Users" },
          { dataKey: "customers", color: "#3b82f6", name: "Customers" },
          { dataKey: "vendors", color: "#10b981", name: "Vendors" },
          { dataKey: "admins", color: "#f59e0b", name: "Admins" },
        ]}
        xAxisKey="month"
      />
    </Card>
  );
};

export default UserRegistrationsChart;
