"use client";

import React, { useEffect, useState } from "react";
import Card from "@/components/ui/cards/Card";
import { CheckSquare, Plus, Trash } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ChecklistItem {
  id: string;
  title: string;
  isCompleted: boolean;
  dueDate?: string | null;
  notes?: string | null;
}

interface Checklist {
  id: string;
  title: string;
  items: ChecklistItem[];
  isCompleted: boolean;
}

const PlanningProgress = () => {
  const [checklist, setChecklist] = useState<Checklist | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);

  // Calculate progress
  const progress = checklist?.items.length
    ? (checklist.items.filter((item) => item.isCompleted).length /
        checklist.items.length) *
      100
    : 0;

  // Fetch checklist data
  const fetchChecklist = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/customer/checklist");
      const data = await response.json();

      if (data.success) {
        setChecklist(data.data);
      } else {
        setError(data.message || "Failed to load checklist");
      }
    } catch (err) {
      setError("Something went wrong. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Toggle completion status
  const toggleTaskStatus = async (itemId: string, currentStatus: boolean) => {
    try {
      const response = await fetch(`/api/customer/checklist/items/${itemId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ isCompleted: !currentStatus }),
      });

      const data = await response.json();

      if (data.success) {
        // Update local state
        setChecklist((prev) => {
          if (!prev) return prev;

          return {
            ...prev,
            items: prev.items.map((item) =>
              item.id === itemId
                ? { ...item, isCompleted: !currentStatus }
                : item
            ),
          };
        });
      }
    } catch (err) {
      console.error("Error updating task:", err);
    }
  };

  // Add new task
  const addTask = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newTaskTitle.trim()) return;

    try {
      const response = await fetch("/api/customer/checklist/items", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ title: newTaskTitle }),
      });

      const data = await response.json();

      if (data.success) {
        // Update local state
        setChecklist((prev) => {
          if (!prev) return prev;

          return {
            ...prev,
            items: [...prev.items, data.data],
          };
        });

        // Reset form
        setNewTaskTitle("");
        setShowAddForm(false);
      }
    } catch (err) {
      console.error("Error adding task:", err);
    }
  };

  // Delete task
  const deleteTask = async (itemId: string) => {
    try {
      const response = await fetch(`/api/customer/checklist/items/${itemId}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (data.success) {
        // Update local state
        setChecklist((prev) => {
          if (!prev) return prev;

          return {
            ...prev,
            items: prev.items.filter((item) => item.id !== itemId),
          };
        });
      }
    } catch (err) {
      console.error("Error deleting task:", err);
    }
  };

  // Load checklist on component mount
  useEffect(() => {
    fetchChecklist();
  }, []);

  if (loading) {
    return (
      <Card
        title="Planning Progress"
        icon={<CheckSquare className="h-5 w-5 mt-1" />}
      >
        <div className="flex justify-center py-8">
          <p>Loading your checklist...</p>
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card
        title="Planning Progress"
        icon={<CheckSquare className="h-5 w-5 mt-1" />}
      >
        <div className="flex flex-col items-center py-6">
          <p className="text-red-500 mb-4">{error}</p>
          <Button onClick={fetchChecklist}>Try Again</Button>
        </div>
      </Card>
    );
  }

  return (
    <Card
      title="Planning Progress"
      icon={<CheckSquare className="h-5 w-5 mt-1" />}
    >
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <p className="text-sm text-gray-500">
            {checklist?.items.filter((item) => item.isCompleted).length || 0}/
            {checklist?.items.length || 0} tasks completed
          </p>
          <p className="text-sm font-medium">{Math.round(progress)}%</p>
        </div>
        <Progress value={progress} className="h-2" />

        <div className="space-y-2">
          {checklist?.items.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between group"
            >
              <div className="flex items-center">
                <input
                  type="checkbox"
                  checked={item.isCompleted}
                  onChange={() => toggleTaskStatus(item.id, item.isCompleted)}
                  className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span
                  className={`ml-2 text-sm ${
                    item.isCompleted
                      ? "text-gray-500 line-through"
                      : "text-gray-900 dark:text-white"
                  }`}
                >
                  {item.title}
                </span>
              </div>
              <button
                onClick={() => deleteTask(item.id)}
                className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-400 hover:text-red-500"
              >
                <Trash className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        {showAddForm ? (
          <form onSubmit={addTask} className="mt-4 space-y-2">
            <Input
              type="text"
              placeholder="Enter task title"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              className="w-full"
            />
            <div className="flex space-x-2">
              <Button type="submit" size="sm">
                Add Task
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setShowAddForm(false);
                  setNewTaskTitle("");
                }}
              >
                Cancel
              </Button>
            </div>
          </form>
        ) : (
          <Button
            variant="outline"
            size="sm"
            className="w-full mt-2"
            onClick={() => setShowAddForm(true)}
          >
            <Plus className="h-4 w-4 mr-1" /> Add Task
          </Button>
        )}
      </div>
    </Card>
  );
};

export default PlanningProgress;
