"use client";

import React, { useEffect, useState } from "react";
import Card from "@/components/ui/cards/Card";
import { CheckSquare, Plus, Trash, Edit } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ConfirmationModal } from "@/components/ui/modals/ConfirmationModal";
import { Modal } from "@/components/ui/modal";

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
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  const [updatingItemId, setUpdatingItemId] = useState<string | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [currentEditItem, setCurrentEditItem] = useState<ChecklistItem | null>(
    null
  );
  const [editTitle, setEditTitle] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Calculate progress
  const progress =
    checklist?.items && checklist?.items.length > 0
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
      setUpdatingItemId(itemId);
      const response = await fetch(`/api/customer/checklist/items/${itemId}`, {
        method: "PUT",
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
    } finally {
      setUpdatingItemId(null);
    }
  };

  // Add new task
  const addTask = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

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
      setError(err instanceof Error ? err.message : "Error adding task:");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete task
  const handleDeleteTask = (itemId: string) => {
    setItemToDelete(itemId);
    setDeleteModalOpen(true);
  };

  const confirmDeleteTask = async () => {
    if (!itemToDelete) return;

    try {
      const response = await fetch(
        `/api/customer/checklist/items/${itemToDelete}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (data.success) {
        // Update local state
        setChecklist((prev) => {
          if (!prev) return prev;

          return {
            ...prev,
            items: prev.items.filter((item) => item.id !== itemToDelete),
          };
        });
      }
    } catch (err) {
      console.error("Error deleting task:", err);
    } finally {
      setDeleteModalOpen(false);
      setItemToDelete(null);
    }
  };

  // Edit task
  const openEditModal = (item: ChecklistItem) => {
    setCurrentEditItem(item);
    setEditTitle(item.title);
    setEditModalOpen(true);
  };

  const handleEditTask = async () => {
    if (!currentEditItem || !editTitle.trim()) return;

    try {
      setUpdatingItemId(currentEditItem.id);
      const response = await fetch(
        `/api/customer/checklist/items/${currentEditItem.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ title: editTitle }),
        }
      );

      const data = await response.json();

      if (data.success) {
        // Update local state
        setChecklist((prev) => {
          if (!prev) return prev;

          return {
            ...prev,
            items: prev.items.map((item) =>
              item.id === currentEditItem.id
                ? { ...item, title: editTitle }
                : item
            ),
          };
        });
        setEditModalOpen(false);
      }
    } catch (err) {
      console.error("Error updating task:", err);
    } finally {
      setUpdatingItemId(null);
    }
  };

  // Update checklist title
  const updateChecklistTitle = async (newTitle: string, id: string) => {
    if (!checklist || !newTitle.trim()) return;

    try {
      const response = await fetch(`/api/customer/checklist/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ title: newTitle }),
      });

      const data = await response.json();

      if (data.success) {
        setChecklist((prev) => {
          if (!prev) return prev;
          return { ...prev, title: newTitle };
        });
      }
    } catch (err) {
      console.error("Error updating checklist:", err);
    }
  };

  // Load checklist on component mount
  useEffect(() => {
    fetchChecklist();
  }, []);

  return (
    <Card
      title={
        <div className="flex justify-between items-center shadow rounded-lg">
          <input
            type="text"
            value={checklist?.title || "Planning Progress"}
            onChange={(e) =>
              updateChecklistTitle(e.target.value, checklist!.id)
            }
            className="bg-transparent border-none focus:ring-2 focus:ring-blue-500 rounded p-1"
          />
          <Edit className="h-4 w-4 ml-2 text-pink-600" />
        </div>
      }
      icon={<CheckSquare className="h-5 w-5 mt-1" />}
    >
      {loading && (
        <div className="flex justify-center py-8">
          <p>Loading your checklist...</p>
        </div>
      )}

      {error && (
        <div className="flex flex-col items-center py-6">
          <p className="text-red-500 mb-4">{error}</p>
          <Button onClick={fetchChecklist}>Try Again</Button>
        </div>
      )}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <p className="text-sm text-pink-600 font-semibold">
            {(checklist?.items &&
              checklist?.items.filter((item) => item.isCompleted).length) ||
              0}
            /{(checklist?.items && checklist?.items.length) || 0} tasks
            completed
          </p>
          <p className="text-sm  font-semibold text-pink-600">
            {Math.round(progress)}%
          </p>
        </div>
        <Progress
          value={progress}
          className="h-2 bg-gray-100 dark:bg-gray-800"
        />
        <div className="space-y-2">
          {checklist?.items &&
            checklist?.items.map((item) => (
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
                    disabled={updatingItemId === item.id}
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
                <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => openEditModal(item)}
                    className="text-gray-400 hover:text-blue-500"
                    disabled={updatingItemId === item.id}
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteTask(item.id)}
                    className="text-gray-400 hover:text-red-500"
                    disabled={updatingItemId === item.id}
                  >
                    <Trash className="h-4 w-4" />
                  </button>
                </div>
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
              <Button
                type="submit"
                size="sm"
                className="bg-amber-200 shadow shadow-black"
              >
                {isSubmitting ? "Adding..." : "Add Task"}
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
            <Plus className="h-4 w-4 mr-1" />
            {showAddForm ? "Adding..." : "Add Task"}
          </Button>
        )}
      </div>

      <ConfirmationModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={confirmDeleteTask}
        title="Delete Task"
        description="Are you sure you want to delete this task? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        variant="destructive"
      />

      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit Task"
        size="md"
      >
        <div className="space-y-4">
          <Input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            placeholder="Task title"
          />
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setEditModalOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleEditTask}
              disabled={
                !editTitle.trim() || updatingItemId === currentEditItem?.id
              }
              className="bg-amber-200 shadow shadow-black"
            >
              {updatingItemId === currentEditItem?.id ? "Saving..." : "Save"}
            </Button>
          </div>
        </div>
      </Modal>
    </Card>
  );
};

export default PlanningProgress;
