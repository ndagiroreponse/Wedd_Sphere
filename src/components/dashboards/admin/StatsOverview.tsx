"use client";

import React from "react";
import { motion } from "framer-motion";
import { Users, Calendar, Briefcase, DollarSign } from "lucide-react";

const stats = [
  {
    id: 1,
    name: "Total Users",
    value: "2,543",
    icon: Users,
    change: "+12%",
    changeType: "positive",
  },
  {
    id: 2,
    name: "Total Vendors",
    value: "456",
    icon: Briefcase,
    change: "+5%",
    changeType: "positive",
  },
  {
    id: 3,
    name: "Total Bookings",
    value: "1,234",
    icon: Calendar,
    change: "+8%",
    changeType: "positive",
  },
  {
    id: 4,
    name: "Revenue",
    value: "$45,231",
    icon: DollarSign,
    change: "+10%",
    changeType: "positive",
  },
];

const StatsOverview = () => {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat, index) => (
        <motion.div
          key={stat.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className="bg-white overflow-hidden shadow rounded-lg dark:bg-gray-800"
        >
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <stat.icon
                  className="h-6 w-6 text-gray-400"
                  aria-hidden="true"
                />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate dark:text-gray-400">
                    {stat.name}
                  </dt>
                  <dd>
                    <div className="text-lg font-medium text-gray-900 dark:text-white">
                      {stat.value}
                    </div>
                  </dd>
                </dl>
              </div>
            </div>
            <div className="mt-4">
              <span
                className={`text-sm font-medium ${
                  stat.changeType === "positive"
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              >
                {stat.change}
              </span>{" "}
              <span className="text-sm text-gray-500 dark:text-gray-400">
                from last month
              </span>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
};

export default StatsOverview;
