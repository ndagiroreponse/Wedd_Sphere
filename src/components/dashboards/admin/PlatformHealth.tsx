"use client";

import React, { useEffect, useState } from "react";
import Card from "@/components/ui/cards/Card";
import { HeartPulse } from "lucide-react";
import CustomBarChart from "@/components/ui/charts/CustomBarChart";
import { useToast } from "@/components/toast-provider";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

interface HealthData {
  name: string;
  uptime: number;
  response: number;
  status: string;
}

interface Incident {
  title: string;
  description: string;
  status: string;
  impact: string;
}

interface Service {
  serviceName: string;
  uptime: number;
  response: number;
  status: string;
}

const PlatformHealth = () => {
  const [healthData, setHealthData] = useState<HealthData[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchHealthData = async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/dashboard/health");
        if (!response.ok) {
          throw new Error("Failed to fetch platform health data");
        }
        const data = await response.json();

        if (data.status === "success") {
          setHealthData(
            data.data.services.map((service: Service) => ({
              name: service.serviceName,
              uptime: service.uptime,
              response: service.response,
              status: service.status,
            }))
          );

          setIncidents(data.data.incidents);
        }
      } catch (error) {
        console.error("Error:", error);
        toast({
          message: error instanceof Error ? error.message : "An error occurred",
          type: "error",
        });
        // Fallback to empty data
        setHealthData([]);
        setIncidents([]);
      } finally {
        setLoading(false);
      }
    };

    fetchHealthData();
  }, [toast]);

  if (loading) {
    return (
      <Card title="Platform Health" icon={<HeartPulse className="h-5 w-5" />}>
        <Skeleton className="h-64 w-full" />
      </Card>
    );
  }

  const transformedData = healthData.map((item) => ({
    ...item,
    [item.name]: item.uptime,
  }));

  return (
    <Card title="Platform Health" icon={<HeartPulse className="h-5 w-5" />}>
      <div className="space-y-4">
        <CustomBarChart
          data={transformedData}
          bars={[
            { dataKey: "uptime", color: "#3b82f6", name: "Uptime (%)" },
            { dataKey: "response", color: "#10b981", name: "Response (ms)" },
          ]}
          xAxisKey="name"
        />

        {incidents.length > 0 && (
          <div className="mt-4">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Recent Incidents
            </h3>
            <div className="space-y-2">
              {incidents.map((incident, index) => (
                <div
                  key={index}
                  className="p-3 border rounded-lg dark:border-gray-700"
                >
                  <div className="flex justify-between items-start">
                    <h4 className="font-medium">{incident.title}</h4>
                    <Badge
                      variant={
                        incident.impact === "CRITICAL"
                          ? "destructive"
                          : incident.impact === "MAJOR"
                          ? "secondary"
                          : "default"
                      }
                      className="ml-2"
                    >
                      {incident.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    {incident.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};

export default PlatformHealth;
