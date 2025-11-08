"use client";

import { motion } from "framer-motion";
import { Progress } from "@/components/ui/progress";

interface ChecklistProgressProps {
  value: number;
}

const progressColors = [
  "bg-red-500", // 0-20%
  "bg-orange-500", // 21-40%
  "bg-yellow-500", // 41-60%
  "bg-blue-500", // 61-80%
  "bg-green-500", // 81-100%
];

export function ChecklistProgress({ value }: ChecklistProgressProps) {
  const colorIndex = Math.min(
    Math.floor(value / 20),
    progressColors.length - 1
  );
  const color = progressColors[colorIndex];

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center  text-[#EED7C4] font-semibold">
        <h3 className="text-sm font-medium">Wedding Planning Progress</h3>
        <span className="text-sm font-medium">{value}%</span>
      </div>
      <motion.div
        initial={{ opacity: 0, y: -5 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Progress
          value={value}
          className="h-2 bg-gray-500 rounded-full"
          indicatorClassName={`transition-all duration-500 ease-out ${color}`}
        />
      </motion.div>
    </div>
  );
}
