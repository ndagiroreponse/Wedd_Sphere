"use client";

import { motion } from "framer-motion";
import { Check, Clock, Trash2, Edit2 } from "lucide-react";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { cn } from "@/lib/utils";

interface ChecklistItemProps {
  id: string;
  title: string;
  isCompleted: boolean;
  dueDate?: Date;
  notes?: string;
  onToggleComplete: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

export const ChecklistItem = ({
  id,
  title,
  isCompleted,
  dueDate,
  notes,
  onToggleComplete,
  onEdit,
  onDelete,
}: ChecklistItemProps) => {
  const formattedDueDate = dueDate
    ? new Date(dueDate).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })
    : null;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -50 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      className={cn(
        "flex items-start p-4 rounded-lg border border-gray-200 dark:border-gray-700",
        isCompleted
          ? "bg-gray-50 dark:bg-gray-800"
          : "bg-white dark:bg-gray-900"
      )}
    >
      <button
        onClick={() => onToggleComplete(id)}
        className={cn(
          "flex-shrink-0 h-5 w-5 rounded-full border flex items-center justify-center mt-1",
          isCompleted
            ? "bg-green-500 border-green-500 text-white"
            : "border-gray-300 dark:border-gray-600"
        )}
      >
        {isCompleted && <Check className="h-3 w-3" />}
      </button>
      <div className="ml-3 flex-1">
        <div className="flex items-center justify-between">
          <h3
            className={cn(
              "text-sm font-medium",
              isCompleted
                ? "text-gray-500 dark:text-gray-400 line-through"
                : "text-gray-900 dark:text-white"
            )}
          >
            {title}
          </h3>
          <div className="flex space-x-2">
            {formattedDueDate && (
              <Badge
                variant={isCompleted ? "outline" : "default"}
                className="flex items-center text-xs"
              >
                <Clock className="h-3 w-3 mr-1" />
                {formattedDueDate}
              </Badge>
            )}
          </div>
        </div>
        {notes && (
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {notes}
          </p>
        )}
      </div>
      <div className="ml-4 flex space-x-2">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => onEdit(id)}
        >
          <Edit2 className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-red-500 hover:text-red-600 dark:hover:text-red-400"
          onClick={() => onDelete(id)}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </motion.div>
  );
};
