"use client";

import { motion } from "framer-motion";
import { Progress } from "@/components/ui/progress";
import { useChecklist } from "@/hooks/useChecklist";

export function ChecklistProgress() {
  const { progress } = useChecklist();

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <h3 className="text-sm font-medium">Wedding Planning Progress</h3>
        <span className="text-sm font-medium">{progress}%</span>
      </div>
      <motion.div
        initial={{ opacity: 0, y: -5 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Progress value={progress} className="h-2" />
      </motion.div>
    </div>
  );
}
