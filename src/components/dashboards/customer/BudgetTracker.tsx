"use client";

import React from "react";
import Card from "@/components/ui/cards/Card";
import { DollarSign } from "lucide-react";
import PieChart from "@/components/ui/charts/PieChart";

const budgetData = [
  { name: "Venue", value: 8000, color: "#3b82f6" },
  { name: "Catering", value: 5000, color: "#10b981" },
  { name: "Photography", value: 3000, color: "#f59e0b" },
  { name: "Attire", value: 2500, color: "#ef4444" },
  { name: "Other", value: 2000, color: "#8b5cf6" },
];

const BudgetTracker = () => {
  const totalBudget = 20000;
  const spent = budgetData.reduce((sum, item) => sum + item.value, 0);
  const remaining = totalBudget - spent;

  return (
    <Card title="Budget Tracker" icon={<DollarSign className="h-5 w-5" />}>
      <div className="space-y-4">
        <div className="flex justify-between">
          <div>
            <p className="text-sm text-gray-500">Total Budget</p>
            <p className="text-lg font-semibold">
              ${totalBudget.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Spent</p>
            <p className="text-lg font-semibold">${spent.toLocaleString()}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Remaining</p>
            <p className="text-lg font-semibold">
              ${remaining.toLocaleString()}
            </p>
          </div>
        </div>
        <div className="h-64">
          <PieChart data={budgetData} />
        </div>
      </div>
    </Card>
  );
};

export default BudgetTracker;
