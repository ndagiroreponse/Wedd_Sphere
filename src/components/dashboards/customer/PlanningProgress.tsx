"use client";

import React, { useEffect, useState } from "react";
import Card from "@/components/ui/cards/Card";
import {
  CheckSquare,
  Trash,
  Edit,
  Plus,
  Calendar,
  AlertCircle,
  ChevronDown,
  ChevronRight,
  Clock,
  Star,
  Target,
} from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ConfirmationModal } from "@/components/ui/modals/ConfirmationModal";
import { Modal } from "@/components/ui/modal";
import { AddItemButton } from "./checklist/AddItemButton";
import { AddChecklistItem } from "./checklist/AddChecklistItem";
import { AddChecklistItemType } from "@/types/checklist";
import { Vendor } from "@/types/vendor";
import { useToast } from "@/components/toast-provider";

interface ChecklistItem {
  id: string;
  title: string;
  isCompleted: boolean;
  dueDate?: string | null;
  notes?: string | null;
  category?: string;
  vendorId?: string | null;
}

interface Checklist {
  id: string;
  title: string;
  description?: string;
  items: ChecklistItem[];
  vendorId?: string | null;
  vendor?: Vendor | null;
  notes?: string | null;
  isCompleted: boolean;
  dueDate?: string | null;
  category?: string;
  priority?: "LOW" | "MEDIUM" | "HIGH";
  isImportant?: boolean;
  createdAt: string;
}

const priorityColors = {
  LOW: "bg-green-100 text-green-800 border-green-200",
  MEDIUM: "bg-yellow-100 text-yellow-800 border-yellow-200",
  HIGH: "bg-red-100 text-red-800 border-red-200",
};

const categoryIcons = {
  photography: "📸",
  catering: "🍽️",
  venue: "🏛️",
  flowers: "🌸",
  music: "🎵",
  decor: "🎨",
  transportation: "🚗",
  default: "📋",
};

const PlanningProgress = () => {
  const [checklists, setChecklists] = useState<Checklist[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedChecklists, setExpandedChecklists] = useState<Set<string>>(
    new Set()
  );
  const [showAddForm, setShowAddForm] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  const [updatingItemId, setUpdatingItemId] = useState<string | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [currentEditItem, setCurrentEditItem] = useState<
    Checklist | ChecklistItem | null
  >(null);
  const [editTitle, setEditTitle] = useState("");
  const [animatingItems, setAnimatingItems] = useState<Set<string>>(new Set());
  const { toast } = useToast();

  // Calculate overall progress
  const totalItems = checklists.reduce(
    (sum, checklist) => sum + checklist.items.length,
    0
  );
  const completedItems = checklists.reduce(
    (sum, checklist) =>
      sum + checklist.items.filter((item) => item.isCompleted).length,
    0
  );
  const overallProgress =
    totalItems > 0 ? (completedItems / totalItems) * 100 : 0;

  // Calculate progress for individual checklist
  const getChecklistProgress = (checklist: Checklist) => {
    if (checklist.items.length === 0) return 0;
    return (
      (checklist.items.filter((item) => item.isCompleted).length /
        checklist.items.length) *
      100
    );
  };

  // Check if task is overdue
  const isOverdue = (dueDate: string | null) => {
    if (!dueDate) return false;
    return new Date(dueDate) < new Date();
  };

  // Format due date
  const formatDueDate = (dueDate: string | null) => {
    if (!dueDate) return null;
    const date = new Date(dueDate);
    const now = new Date();
    const diffDays = Math.ceil(
      (date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (diffDays === 0) return "Due today";
    if (diffDays === 1) return "Due tomorrow";
    if (diffDays === -1) return "Due yesterday";
    if (diffDays < 0) return `${Math.abs(diffDays)} days overdue`;
    return `Due in ${diffDays} days`;
  };

  // Toggle checklist expansion
  const toggleChecklistExpansion = (checklistId: string) => {
    setExpandedChecklists((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(checklistId)) {
        newSet.delete(checklistId);
      } else {
        newSet.add(checklistId);
      }
      return newSet;
    });
  };

  // Fetch checklist data
  const fetchChecklists = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/customer/checklist");
      const data = await response.json();

      if (data.success) {
        setChecklists(data.data || []);
        // Auto-expand first checklist if any exist
        if (data.data && data.data.length > 0) {
          setExpandedChecklists(new Set([data.data[0].id]));
        }
      } else {
        setError(data.message || "Failed to load checklists");
      }
    } catch (error) {
      if (error instanceof Error) {
        toast({
          message: error.message,
          type: "error",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  // Toggle completion status with animation
  const toggleTaskStatus = async (itemId: string, currentStatus: boolean) => {
    try {
      setUpdatingItemId(itemId);
      setAnimatingItems((prev) => new Set([...prev, itemId]));

      const response = await fetch(`/api/customer/checklist/items/${itemId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ isCompleted: !currentStatus }),
      });

      const data = await response.json();

      if (data.success) {
        // Add completion animation delay
        setTimeout(() => {
          setChecklists((prev) =>
            prev.map((checklist) => ({
              ...checklist,
              items: checklist.items.map((item) =>
                item.id === itemId
                  ? { ...item, isCompleted: !currentStatus }
                  : item
              ),
            }))
          );

          setTimeout(() => {
            setAnimatingItems((prev) => {
              const newSet = new Set(prev);
              newSet.delete(itemId);
              return newSet;
            });
          }, 300);
        }, 100);

        fetchChecklists();
      }
    } catch (err) {
      setAnimatingItems((prev) => {
        const newSet = new Set(prev);
        newSet.delete(itemId);
        return newSet;
      });
      if (err instanceof Error) {
        toast({
          message: err.message,
          type: "error",
        });
      }
    } finally {
      setUpdatingItemId(null);
    }
  };

  // Add new task
  const handleAddItem = async (
    item: AddChecklistItemType,
    checklistId: string | null = null
  ) => {
    try {
      const response = await fetch("/api/customer/checklist/items", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ item, checklistId }),
      });

      if (!response.ok) throw new Error("Failed to Add new task");

      const { data } = await response.json();

      console.log("New checklist item added:", data);

      // Add new item to the checklist state
      setChecklists((prev) =>
        prev.map((checklist) => {
          if (checklist.id === data.checklistId) {
            return {
              ...checklist,
              items: [...checklist.items, data.item],
            };
          }
          return checklist;
        })
      );
      toast({
        message: "Task item added successfully",
        type: "success",
      });
    } catch (error) {
      console.error("Error adding checklist item:", error);
      if (error instanceof Error) {
        toast({
          message: error.message,
          type: "error",
        });
      }
    } finally {
      fetchChecklists();
      setShowAddForm(false);
    }
  };

  // Delete checklist (main task)
  const handleDeleteChecklist = (checklistId: string) => {
    setItemToDelete(checklistId);
    setDeleteModalOpen(true);
  };

  const confirmDeleteChecklist = async () => {
    if (!itemToDelete) return;

    try {
      const response = await fetch(`/api/customer/checklist/${itemToDelete}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (data.success) {
        setChecklists((prev) =>
          prev.filter((checklist) => checklist.id !== itemToDelete)
        );
        toast({
          message: "Checklist deleted successfully",
          type: "success",
        });
      }
    } catch (err) {
      if (err instanceof Error) {
        toast({
          message: err.message,
          type: "error",
        });
      }
    } finally {
      setDeleteModalOpen(false);
      setItemToDelete(null);
    }
  };

  // Delete task item
  const handleDeleteTaskItem = (itemId: string) => {
    setItemToDelete(itemId);
    setDeleteModalOpen(true);
  };

  const confirmDeleteTaskItem = async () => {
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
        setChecklists((prev) =>
          prev.map((checklist) => ({
            ...checklist,
            items: checklist.items.filter((item) => item.id !== itemToDelete),
          }))
        );
        toast({
          message: "Task item deleted successfully",
          type: "success",
        });
      }
    } catch (err) {
      if (err instanceof Error) {
        toast({
          message: err.message,
          type: "error",
        });
      }
    } finally {
      setDeleteModalOpen(false);
      setItemToDelete(null);
    }
  };

  // Open edit modal for either checklist or task item
  const openEditModal = (item: Checklist | ChecklistItem) => {
    setCurrentEditItem(item);
    setEditTitle(item.title);
    setEditModalOpen(true);
  };

  // Handle edit for either checklist or task item
  const handleEdit = async () => {
    if (!currentEditItem || !editTitle.trim()) return;

    try {
      setUpdatingItemId(currentEditItem.id);

      // Determine if we're editing a checklist or a checklist item
      const isChecklist = "items" in currentEditItem;
      const endpoint = isChecklist
        ? `/api/customer/checklist/${currentEditItem.id}`
        : `/api/customer/checklist/items/${currentEditItem.id}`;

      const response = await fetch(endpoint, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ title: editTitle }),
      });

      const data = await response.json();

      if (data.success) {
        if (isChecklist) {
          setChecklists((prev) =>
            prev.map((checklist) =>
              checklist.id === currentEditItem.id
                ? { ...checklist, title: editTitle }
                : checklist
            )
          );
        } else {
          setChecklists((prev) =>
            prev.map((checklist) => ({
              ...checklist,
              items: checklist.items.map((item) =>
                item.id === currentEditItem.id
                  ? { ...item, title: editTitle }
                  : item
              ),
            }))
          );
        }
        setEditModalOpen(false);
        toast({
          message: "Item updated successfully",
          type: "success",
        });
      }
    } catch (err) {
      if (err instanceof Error) {
        toast({
          message: err.message,
          type: "error",
        });
      }
    } finally {
      setUpdatingItemId(null);
      fetchChecklists();
    }
  };

  // Load checklists on component mount
  useEffect(() => {
    fetchChecklists();
  }, []);

  return (
    <Card
      title={
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Target className="h-5 w-5 text-pink-600" />
            <span className="font-semibold text-gray-900 dark:text-white">
              Wedding Planning Progress
            </span>
          </div>
        </div>
      }
      icon={<CheckSquare className="h-5 w-5 mt-1" />}
    >
      {loading && (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-600"></div>
        </div>
      )}

      {error && (
        <div className="flex flex-col items-center py-6">
          <AlertCircle className="h-8 w-8 text-red-500 mb-2" />
          <p className="text-red-500 mb-4 text-center">{error}</p>
          <Button
            onClick={fetchChecklists}
            className="bg-pink-600 hover:bg-pink-700"
          >
            Try Again
          </Button>
        </div>
      )}

      {!loading && !error && (
        <div className="space-y-6">
          {/* Overall Progress */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Overall Progress
              </h3>
            </div>
            <Progress
              value={overallProgress}
              className="h-3 bg-gray-100 dark:bg-gray-800"
            />
          </div>

          <div className="flex justify-between items-center">
            <p className="text-sm text-pink-600 font-semibold">
              {completedItems}/{totalItems} tasks completed
            </p>
            <p className="text-sm  font-semibold text-pink-600">
              {Math.round(overallProgress)}%
            </p>
          </div>

          {/* Checklists */}
          <div className="space-y-4">
            {checklists.map((checklist, index) => {
              const progress = getChecklistProgress(checklist);
              const isExpanded = expandedChecklists.has(checklist.id);
              const isOverdueChecklist = isOverdue(
                checklist?.dueDate || new Date().toISOString()
              );

              return (
                <div
                  key={checklist.id}
                  className={`border rounded-lg transition-all duration-300 ${
                    isOverdueChecklist
                      ? "border-red-200 bg-red-50 dark:bg-red-900/10"
                      : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
                  } transform hover:scale-[1.02] hover:shadow-lg`}
                  style={{
                    animationDelay: `${index * 100}ms`,
                    animationName: "fadeInUp",
                    animationDuration: "0.5s",
                    animationTimingFunction: "ease-out",
                    animationFillMode: "forwards",
                  }}
                >
                  {/* Checklist Header */}
                  <div
                    className="p-4 cursor-pointer group"
                    onClick={() => toggleChecklistExpansion(checklist.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <button className="transition-transform duration-200">
                          {isExpanded ? (
                            <ChevronDown className="h-5 w-5 text-gray-500" />
                          ) : (
                            <ChevronRight className="h-5 w-5 text-gray-500" />
                          )}
                        </button>
                        <div className="flex items-center space-x-2">
                          <span className="text-2xl">
                            {categoryIcons[
                              checklist.category as keyof typeof categoryIcons
                            ] || categoryIcons.default}
                          </span>
                          <div>
                            <div className="flex items-center space-x-2">
                              <h4 className="font-semibold text-gray-900 dark:text-white">
                                {checklist.title}
                              </h4>
                            </div>
                            {checklist.description && (
                              <p className="text-sm text-gray-500 mt-1">
                                {checklist.description}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-between items-center">
                      {checklist.isImportant && (
                        <Star className="h-4 w-4 text-yellow-500 fill-current" />
                      )}
                      {checklist.priority && (
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium border ${
                            priorityColors[checklist.priority]
                          }`}
                        ></span>
                      )}
                    </div>

                    {/* Progress bar */}
                    <div className="mt-3">
                      <div className="flex justify-between items-center space-x-4">
                        {checklist.dueDate && (
                          <div
                            className={`flex items-center space-x-1 text-sm ${
                              isOverdueChecklist
                                ? "text-red-600"
                                : "text-pink-500"
                            }`}
                          >
                            <Calendar className="h-4 w-4" />
                            <span>{formatDueDate(checklist.dueDate)}</span>
                          </div>
                        )}
                        <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              openEditModal(checklist);
                            }}
                            className="text-gray-400 hover:text-blue-500 transition-colors duration-200"
                            disabled={updatingItemId === checklist.id}
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteChecklist(checklist.id);
                            }}
                            className="text-gray-400 hover:text-red-500 transition-colors duration-200"
                            disabled={updatingItemId === checklist.id}
                          >
                            <Trash className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      <Progress
                        value={progress}
                        className="h-2 bg-gray-100 dark:bg-gray-700"
                      />
                      <div className="flex justify-between items-center mt-1">
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                          {
                            checklist.items.filter((item) => item.isCompleted)
                              .length
                          }
                          /{checklist.items.length}
                        </div>
                        <div className="text-xs text-gray-500">
                          {Math.round(progress)}% complete
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Checklist Items */}
                  {isExpanded && (
                    <div className="border-t border-gray-200 dark:border-gray-700">
                      <div className="p-4 space-y-3">
                        {checklist.items.map((item, itemIndex) => {
                          const isAnimating = animatingItems.has(item.id);
                          const isItemOverdue = isOverdue(
                            item?.dueDate || new Date().toISOString()
                          );

                          return (
                            <div
                              key={item.id}
                              className={`flex items-center justify-between group p-3 rounded-lg transition-all duration-300 ${
                                item.isCompleted
                                  ? "bg-green-200 dark:bg-green-900/10 shadow shadow-red-900"
                                  : isItemOverdue
                                  ? "bg-red-200 dark:bg-red-900/10  shadow shadow-green-900"
                                  : "bg-white dark:bg-gray-700/50 shadow shadow-black"
                              } ${
                                isAnimating
                                  ? "scale-105 shadow-md"
                                  : "hover:shadow-sm"
                              }`}
                              style={{
                                animationDelay: `${itemIndex * 50}ms`,
                                animationName: "fadeInUp",
                                animationDuration: "0.5s",
                                animationTimingFunction: "ease-out",
                                animationFillMode: "forwards",
                              }}
                            >
                              <div className="flex items-center space-x-3 flex-1">
                                <div className="relative">
                                  <input
                                    type="checkbox"
                                    checked={item.isCompleted}
                                    onChange={() =>
                                      toggleTaskStatus(
                                        item.id,
                                        item.isCompleted
                                      )
                                    }
                                    className={`h-5 w-5 rounded border-2 transition-all duration-200 ${
                                      item.isCompleted
                                        ? "bg-green-500 border-green-500 text-white"
                                        : "border-gray-300 hover:border-pink-500"
                                    } focus:ring-2 focus:ring-pink-500 focus:ring-offset-1`}
                                    disabled={updatingItemId === item.id}
                                  />
                                  {updatingItemId === item.id && (
                                    <div className="absolute inset-0 flex items-center justify-center">
                                      <div className="w-3 h-3 border-2 border-pink-500 border-t-transparent rounded-full animate-spin"></div>
                                    </div>
                                  )}
                                </div>

                                <div className="flex-1">
                                  <span
                                    className={`text-sm transition-all duration-200 ${
                                      item.isCompleted
                                        ? "text-gray-500 line-through"
                                        : "text-gray-900 dark:text-white"
                                    }`}
                                  >
                                    {item.title}
                                  </span>
                                  {item.dueDate && (
                                    <div
                                      className={`flex items-center space-x-1 text-xs mt-1 ${
                                        isItemOverdue
                                          ? "text-red-500"
                                          : "text-gray-400"
                                      }`}
                                    >
                                      <Clock className="h-3 w-3" />
                                      <span>{formatDueDate(item.dueDate)}</span>
                                    </div>
                                  )}
                                </div>
                              </div>

                              <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    openEditModal(item);
                                  }}
                                  className="text-gray-400 hover:text-blue-500 transition-colors duration-200"
                                  disabled={updatingItemId === item.id}
                                >
                                  <Edit className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteTaskItem(item.id);
                                  }}
                                  className="text-gray-400 hover:text-red-500 transition-colors duration-200"
                                  disabled={updatingItemId === item.id}
                                >
                                  <Trash className="h-4 w-4" />
                                </button>
                              </div>
                            </div>
                          );
                        })}

                        {/* Add new task form */}
                        {showAddForm ? (
                          <AddChecklistItem
                            onSave={handleAddItem}
                            onCancel={() => setShowAddForm(false)}
                            defaultChecklistId={checklist.id}
                            defaultCategory={checklist.category || ""}
                            defaultVendor={checklist.vendor}
                            isOpen={showAddForm}
                          />
                        ) : (
                          <Button
                            variant="outline"
                            className="w-full p-3 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg text-gray-500 hover:text-pink-600 hover:border-pink-600 transition-all duration-200 flex items-center justify-center space-x-2"
                            onClick={() => setShowAddForm(true)}
                          >
                            <Plus className="h-4 w-4 mr-2" />
                            Add new task
                          </Button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {checklists.length === 0 && (
            <div className="text-center py-12">
              <CheckSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                No checklists yet
              </h3>
              <p className="text-gray-500 mb-4">
                Start planning your wedding by creating your first checklist.
              </p>
            </div>
          )}

          <AddItemButton />
        </div>
      )}

      {/* Modals */}
      <ConfirmationModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={
          itemToDelete && checklists.some((c) => c.id === itemToDelete)
            ? confirmDeleteChecklist
            : confirmDeleteTaskItem
        }
        title={
          itemToDelete && checklists.some((c) => c.id === itemToDelete)
            ? "Delete Checklist"
            : "Delete Task Item"
        }
        description={
          itemToDelete && checklists.some((c) => c.id === itemToDelete)
            ? "Are you sure you want to delete this checklist and all its items? This action cannot be undone."
            : "Are you sure you want to delete this task item? This action cannot be undone."
        }
        confirmText="Delete"
        cancelText="Cancel"
        variant="destructive"
        loading={loading}
      />

      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title={
          currentEditItem && "items" in currentEditItem
            ? "Edit Checklist"
            : "Edit Task Item"
        }
        size="md"
      >
        <div className="space-y-4">
          <Input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            placeholder={
              currentEditItem && "items" in currentEditItem
                ? "Checklist title"
                : "Task item title"
            }
          />
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setEditModalOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleEdit}
              disabled={
                !editTitle.trim() || updatingItemId === currentEditItem?.id
              }
              className="bg-pink-600 hover:bg-pink-700 text-white"
            >
              {updatingItemId === currentEditItem?.id ? "Saving..." : "Save"}
            </Button>
          </div>
        </div>
      </Modal>

      <style jsx>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slideInLeft {
          from {
            opacity: 0;
            transform: translateX(-20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
      `}</style>
    </Card>
  );
};

export default PlanningProgress;
