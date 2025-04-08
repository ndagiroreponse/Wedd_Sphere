"use client";

import React from "react";
import Card from "@/components/ui/cards/Card";
import { CheckSquare } from "lucide-react";
import { Progress } from "@/components/ui/progress";

const tasks = [
  { name: "Venue Booking", completed: true },
  { name: "Catering", completed: true },
  { name: "Photographer", completed: false },
  { name: "Invitations", completed: false },
  { name: "Wedding Dress", completed: false },
];

const PlanningProgress = () => {
  const completedCount = tasks.filter((task) => task.completed).length;
  const progress = (completedCount / tasks.length) * 100;

  return (
    <Card
      title="Planning Progress"
      icon={<CheckSquare className="h-5 w-5 mt-1" />}
    >
      <div className="space-y-4">
        <Progress value={progress} className="h-2" />
        <div className="space-y-2">
          {tasks.map((task, index) => (
            <div key={index} className="flex items-center">
              <input
                type="checkbox"
                checked={task.completed}
                readOnly
                className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span
                className={`ml-2 text-sm ${
                  task.completed
                    ? "text-gray-500 line-through"
                    : "text-gray-900 dark:text-white"
                }`}
              >
                {task.name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
};

export default PlanningProgress;
