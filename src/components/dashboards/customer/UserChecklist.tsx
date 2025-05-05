"use client";

import { motion } from "framer-motion";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Plus, X } from "lucide-react";
import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface ChecklistItem {
  id: string;
  title: string;
  isCompleted: boolean;
  dueDate?: string;
  vendorId?: string;
}

export function UserChecklist({ onClose }: { onClose: () => void }) {
  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [newItemTitle, setNewItemTitle] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchChecklist = async () => {
      try {
        const response = await fetch("/api/customer/checklist");
        if (!response.ok) throw new Error("Failed to fetch checklist");
        const { data } = await response.json();
        setItems(data?.items || []);
      } catch (error) {
        console.error("Error fetching checklist:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchChecklist();
  }, []);

  const addItem = async () => {
    if (!newItemTitle.trim()) return;

    try {
      const response = await fetch("/api/customer/checklist/items", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: newItemTitle,
        }),
      });

      if (!response.ok) throw new Error("Failed to add item");

      const { data } = await response.json();
      setItems([...items, data]);
      setNewItemTitle("");
    } catch (error) {
      console.error("Error adding checklist item:", error);
    }
  };

  const toggleItem = async (itemId: string) => {
    try {
      const updatedItems = items.map((item) =>
        item.id === itemId ? { ...item, isCompleted: !item.isCompleted } : item
      );
      setItems(updatedItems);

      // In a real app, you would also update this on the server
      await fetch(`/api/customer/checklist/items/${itemId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          isCompleted: !items.find((i) => i.id === itemId)?.isCompleted,
        }),
      });
    } catch (error) {
      console.error("Error toggling checklist item:", error);
      // Revert if there's an error
      setItems(items);
    }
  };

  const deleteItem = async (itemId: string) => {
    try {
      await fetch(`/api/customer/checklist/items/${itemId}`, {
        method: "DELETE",
      });

      setItems(items.filter((item) => item.id !== itemId));
    } catch (error) {
      console.error("Error deleting checklist item:", error);
    }
  };

  const completedCount = items.filter((item) => item.isCompleted).length;
  const progressPercentage =
    items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Wedding Checklist</h3>
        <Button variant="ghost" size="sm" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span>
            {completedCount} of {items.length} completed
          </span>
          <span>{progressPercentage}%</span>
        </div>
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-pink-600"
            initial={{ width: "0%" }}
            animate={{ width: `${progressPercentage}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </div>

      {/* Add New Item */}
      <div className="flex space-x-2">
        <Input
          placeholder="Add new task..."
          value={newItemTitle}
          onChange={(e) => setNewItemTitle(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addItem()}
        />
        <Button size="icon" onClick={addItem}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      {/* Checklist Items */}
      <div className="space-y-2 max-h-[400px] overflow-y-auto">
        {loading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-10 bg-gray-100 rounded animate-pulse" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <p className="text-center text-gray-500 py-4">
            No checklist items yet
          </p>
        ) : (
          items.map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: 50 }}
              layout
              className="flex items-center justify-between p-2 bg-white rounded-lg border"
            >
              <div className="flex items-center space-x-2 flex-1">
                <Checkbox
                  id={`item-${item.id}`}
                  checked={item.isCompleted}
                  onCheckedChange={() => toggleItem(item.id)}
                />
                <label
                  htmlFor={`item-${item.id}`}
                  className={`text-sm leading-none ${
                    item.isCompleted ? "line-through text-gray-400" : ""
                  }`}
                >
                  {item.title}
                </label>
              </div>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={() => deleteItem(item.id)}
                    >
                      <X className="h-3 w-3 text-gray-500" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent className="bg-white shadow shadow-black">
                    <p>Delete item</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
