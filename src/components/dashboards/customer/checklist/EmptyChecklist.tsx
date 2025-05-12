"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useState } from "react";
import { AddChecklistItem } from "./AddChecklistItem";

export function EmptyChecklist() {
  const [isAdding, setIsAdding] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.3 }}
      className="flex flex-col items-center justify-center py-12 border-2 border-dashed rounded-lg"
    >
      {isAdding ? (
        <AddChecklistItem
          isOpen={isAdding}
          onCancel={() => setIsAdding(false)}
          onSave={() => setIsAdding(false)}
        />
      ) : (
        <>
          <div className="text-center space-y-2 max-w-md px-4">
            <h3 className="text-lg font-medium">No checklist items yet</h3>
            <p className="text-sm text-muted-foreground">
              Start by adding tasks to your wedding checklist to keep track of
              everything you need to plan your perfect day.
            </p>
          </div>
          <Button
            onClick={() => setIsAdding(true)}
            className="mt-6 shadow bg-amber-500 hover:bg-amber-200 transition-all duration-300"
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Your First Task
          </Button>
        </>
      )}
    </motion.div>
  );
}
