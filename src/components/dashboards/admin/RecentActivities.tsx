"use client";

import React from "react";
import { Activity, Clock, User, Calendar, Mail } from "lucide-react";
import Card from "@/components/ui/cards/Card";

const activities = [
  {
    id: 1,
    type: "login",
    user: "John Doe",
    time: "2 minutes ago",
    icon: <Activity className="h-5 w-5 text-blue-500" />,
  },
  {
    id: 2,
    type: "booking",
    user: "Sarah Smith",
    time: "15 minutes ago",
    icon: <Calendar className="h-5 w-5 text-green-500" />,
  },
  {
    id: 3,
    type: "registration",
    user: "New Vendor",
    time: "1 hour ago",
    icon: <User className="h-5 w-5 text-purple-500" />,
  },
  {
    id: 4,
    type: "message",
    user: "Wedding Planner",
    time: "3 hours ago",
    icon: <Mail className="h-5 w-5 text-yellow-500" />,
  },
];

const RecentActivities = () => {
  return (
    <Card title="Recent Activities" icon={<Clock className="h-5 w-5" />}>
      <div className="space-y-4">
        {activities.map((activity) => (
          <div key={activity.id} className="flex items-start">
            <div className="flex-shrink-0 mt-1">{activity.icon}</div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                {activity.user} - {activity.type}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {activity.time}
              </p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};

export default RecentActivities;
