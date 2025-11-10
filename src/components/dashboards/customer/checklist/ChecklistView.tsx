"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  CheckSquare,
  Calendar,
  Clock,
  Star,
  Target,
  ChevronDown,
  ChevronRight,
  Edit,
  Trash,
} from "lucide-react";
import { useChecklist } from "@/hooks/useChecklist";
import { Button } from "@/components/ui/button";
import { EmptyChecklist } from "./EmptyChecklist";
import { ChecklistFilters } from "./ChecklistFilters";
import { ChecklistStats } from "./ChecklistStats";
import { AddChecklistItem } from "./AddChecklistItem";
import { useToast } from "@/components/toast-provider";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { useState } from "react";
import { AddChecklist } from "./AddChecklist";
import {
  AddChecklistItemType,
  AddParentChecklist,
  Checklist,
  ChecklistItemType,
} from "@/types/checklist";
import { AddItemButton } from "./AddItemButton";

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

const checklistCardVariants = {
  hidden: {
    opacity: 0,
    y: 30,
    scale: 0.95,
  },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring" as const,
      damping: 20,
      stiffness: 100,
    },
  },
  exit: {
    opacity: 0,
    y: -20,
    scale: 0.95,
    transition: {
      duration: 0.2,
    },
  },
  hover: {
    y: -8,
    scale: 1.02,
    boxShadow:
      "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
    transition: {
      type: "spring" as const,
      damping: 15,
      stiffness: 200,
    },
  },
};

const priorityColors = {
  LOW: "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/20 dark:text-green-300",
  MEDIUM:
    "bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-300",
  HIGH: "bg-red-100 text-red-800 border-red-200 dark:bg-red-900/20 dark:text-red-300",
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

export function ChecklistView() {
  const {
    checklists,
    filters,
    setFilters,
    toggleComplete,
    deleteItem,
    addItem,
    addChecklist,
    isLoading,
  } = useChecklist();

  const [isAddingChecklist, setIsAddingChecklist] = useState(false);
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [isAddingSubItem, setIsAddingSubItem] = useState(false);
  const [selectedChecklistId, setSelectedChecklistId] = useState<string>("");
  const [expandedChecklists, setExpandedChecklists] = useState<Set<string>>(
    new Set()
  );
  const [animatingItems, setAnimatingItems] = useState<Set<string>>(new Set());
  const [updatingItemId, setUpdatingItemId] = useState<string | null>(null);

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
    if (!checklist.items || checklist.items.length === 0) return 0;
    return (
      (checklist.items.filter((item: ChecklistItemType) => item.isCompleted)
        .length /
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

  // Enhanced toggle completion with animation
  const handleToggleComplete = async (checklistId: string, itemId: string) => {
    try {
      setUpdatingItemId(itemId);
      setAnimatingItems((prev) => new Set([...prev, itemId]));

      // Add a small delay for visual feedback
      setTimeout(async () => {
        await toggleComplete(checklistId, itemId);

        setTimeout(() => {
          setAnimatingItems((prev) => {
            const newSet = new Set(prev);
            newSet.delete(itemId);
            return newSet;
          });
        }, 300);
      }, 100);
    } catch (error) {
      toast({
        message:
          error instanceof Error ? error.message : "Failed to update task",
        type: "error",
      });
      setAnimatingItems((prev) => {
        const newSet = new Set(prev);
        newSet.delete(itemId);
        return newSet;
      });
    } finally {
      setUpdatingItemId(null);
    }
  };

  const handleAddChecklist = async (checklist: AddParentChecklist) => {
    try {
      await addChecklist(checklist);
      setIsAddingChecklist(false);
      toast({
        message: "Checklist created successfully",
        type: "success",
      });
    } catch (error) {
      toast({
        message:
          error instanceof Error ? error.message : "Failed to create checklist",
        type: "error",
      });
    }
  };

  const handleAddItem = async (item: AddChecklistItemType) => {
    try {
      if (checklists.length > 0) {
        const newItem = {
          ...item,
          checklistId: checklists[0].id,
          isCompleted: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        await addItem(checklists[0].id, newItem);
        setIsAddingItem(false);
        toast({
          message: "Task added successfully",
          type: "success",
        });
      } else {
        throw new Error("No checklists available");
      }
    } catch (error) {
      toast({
        message: error instanceof Error ? error.message : "Failed to add task",
        type: "error",
      });
    }
  };

  const handleAddSubItem = async (item: AddChecklistItemType) => {
    try {
      await addItem(selectedChecklistId, item);
      toast({
        message: "Sub-task added successfully",
        type: "success",
      });
      setIsAddingSubItem(false);
    } catch (error) {
      toast({
        message:
          error instanceof Error ? error.message : "Failed to add sub-task",
        type: "error",
      });
    }
  };

  // Enhanced loading skeleton
  const LoadingSkeleton = () => (
    <div className="space-y-6">
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-full" />
        <div className="flex justify-between">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-16" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-4 w-16" />
              </div>
              <Skeleton className="h-2 w-full" />
              <div className="space-y-3">
                {[...Array(3)].map((_, j) => (
                  <div key={j} className="flex items-center space-x-3">
                    <Skeleton className="h-5 w-5 rounded" />
                    <Skeleton className="h-4 flex-1" />
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      {/* Enhanced Header with Animation */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-r from-[#EED7C4] to-purple-600 rounded-lg shadow-lg">
              <Target className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-3xl font-bold bg-gradient-to-r from-[#EED7C4] to-purple-600 bg-clip-text text-transparent">
                Wedding Planning Checklists
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Track your progress and stay organized
              </p>
            </div>
          </div>
          <AddItemButton />
        </div>
      </motion.div>
      {isLoading ? (
        <LoadingSkeleton />
      ) : (
        <>
          {/* Enhanced Stats Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <ChecklistStats />
          </motion.div>

          {/* Enhanced Progress Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm"
          >
            <div className="space-y-4">
              <div className="grid justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
                  <CheckSquare className="h-5 w-5 mr-2 text-[#EED7C4]" />
                  Overall Progress
                </h3>
                {/* Header with impressive stats */}
                <motion.div
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-center space-y-2"
                >
                  <p className="text-gray-600">
                    {overallProgress > 80
                      ? "🎉 Almost there! "
                      : overallProgress > 50
                      ? "🌟 Great progress! "
                      : "🚀 Let's get started! "}
                    <span className="text-sm font-medium text-[#EED7C4]">
                      {Math.round(overallProgress)}% complete
                    </span>
                  </p>
                </motion.div>
              </div>

              <div className="relative">
                <Progress
                  value={overallProgress}
                  className="h-3 bg-gray-100 dark:bg-gray-700"
                />
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${overallProgress}%` }}
                  transition={{ duration: 1, ease: "easeOut", delay: 0.5 }}
                  className="absolute top-0 left-0 h-3 bg-gradient-to-r from-[#EED7C4] to-purple-600 rounded-full"
                />
              </div>

              <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                <span>{completedItems} completed</span>
                <span>{totalItems} total tasks</span>
              </div>
            </div>
          </motion.div>

          {/* Enhanced Filters */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <ChecklistFilters filters={filters} onFilterChange={setFilters} />
          </motion.div>

          {/* Enhanced Checklists Grid */}
          {!isLoading && checklists.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 }}
            >
              <EmptyChecklist />
            </motion.div>
          ) : (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              <AnimatePresence mode="popLayout">
                {checklists.map((checklist, index) => {
                  const progress = getChecklistProgress(checklist);
                  const isExpanded = expandedChecklists.has(checklist.id);
                  const isOverdueChecklist = isOverdue(
                    checklist?.dueDate || null
                  );

                  return (
                    <motion.div
                      key={checklist.id}
                      variants={checklistCardVariants}
                      initial="hidden"
                      animate="show"
                      exit="exit"
                      whileHover="hover"
                      layout
                      className={`relative bg-white dark:bg-gray-800 rounded-xl border-2 transition-all duration-300 overflow-hidden ${
                        isOverdueChecklist
                          ? "border-red-200 bg-red-50 dark:bg-red-900/10 dark:border-red-700"
                          : "border-gray-200 dark:border-gray-700 hover:border-pink-300 dark:hover:border-[#EED7C4]"
                      }`}
                    >
                      {/* Gradient overlay */}
                      <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-pink-50/30 dark:to-pink-900/10 pointer-events-none" />

                      {/* Header */}
                      <div
                        className="p-6 cursor-pointer relative z-10"
                        onClick={() => toggleChecklistExpansion(checklist.id)}
                      >
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center space-x-3">
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              className="transition-transform duration-200"
                            >
                              {isExpanded ? (
                                <ChevronDown className="h-5 w-5 text-gray-500" />
                              ) : (
                                <ChevronRight className="h-5 w-5 text-gray-500" />
                              )}
                            </motion.button>

                            <div className="flex items-center space-x-2">
                              <span className="text-2xl">
                                {categoryIcons[
                                  checklist.category as keyof typeof categoryIcons
                                ] || categoryIcons.default}
                              </span>
                              <div>
                                <h3 className="font-semibold text-gray-900 dark:text-white text-lg">
                                  {checklist.title}
                                </h3>
                                {checklist.description && (
                                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                    {checklist.description}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Progress */}
                        <div className="space-y-3">
                          <div className="flex justify-between items-center mb-2">
                            <div className="flex items-center space-x-2">
                              {checklist.isImportant && (
                                <Star className="h-4 w-4 text-yellow-500 fill-current" />
                              )}
                              {checklist.priority && (
                                <span
                                  className={`px-2 py-1 rounded-full text-xs font-medium border ${
                                    priorityColors[checklist.priority]
                                  }`}
                                >
                                  {checklist.priority}
                                </span>
                              )}
                            </div>
                            {checklist.dueDate && (
                              <div
                                className={`flex items-center space-x-1 text-sm ${
                                  isOverdueChecklist
                                    ? "text-red-600"
                                    : "text-[#EED7C4]"
                                }`}
                              >
                                <Calendar className="h-4 w-4" />
                                <span>{formatDueDate(checklist.dueDate)}</span>
                              </div>
                            )}
                          </div>
                          <div className="relative">
                            <Progress
                              value={progress}
                              className="h-2 bg-gray-100 dark:bg-gray-700"
                            />
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${progress}%` }}
                              transition={{
                                duration: 0.8,
                                ease: "easeOut",
                                delay: index * 0.1,
                              }}
                              className="absolute top-0 left-0 h-2 bg-gradient-to-r from-[#EED7C4] to-purple-600 rounded-full"
                            />
                          </div>

                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              {checklist.items?.filter(
                                (i: ChecklistItemType) => i.isCompleted
                              ).length || 0}{" "}
                              / {checklist.items?.length || 0} completed
                            </span>
                            <span className="text-sm font-medium text-[#EED7C4]">
                              {Math.round(progress)}%
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Expanded Content */}
                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3, ease: "easeInOut" }}
                            className="border-t border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900/20"
                          >
                            <div className="p-6 space-y-3">
                              {checklist.items &&
                              checklist.items.length === 0 ? (
                                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                                  <CheckSquare className="h-8 w-8 mx-auto mb-2 opacity-50" />
                                  <p>No tasks in this checklist</p>
                                </div>
                              ) : (
                                <AnimatePresence>
                                  {checklist.items?.map(
                                    (
                                      item: ChecklistItemType,
                                      itemIndex: number
                                    ) => {
                                      const isAnimating = animatingItems.has(
                                        item.id
                                      );
                                      const isItemOverdue = isOverdue(
                                        item?.dueDate || null
                                      );

                                      return (
                                        <motion.div
                                          key={item.id}
                                          initial={{ opacity: 0, x: -20 }}
                                          animate={{ opacity: 1, x: 0 }}
                                          exit={{ opacity: 0, x: 20 }}
                                          transition={{
                                            delay: itemIndex * 0.05,
                                          }}
                                          className={`flex items-center justify-between p-3 rounded-lg transition-all duration-300 ${
                                            item.isCompleted
                                              ? "bg-green-100 dark:bg-green-900/20 shadow-sm"
                                              : isItemOverdue
                                              ? "bg-red-100 dark:bg-red-900/20 shadow-sm"
                                              : "bg-white dark:bg-gray-800 shadow-sm hover:shadow-md"
                                          } ${
                                            isAnimating
                                              ? "scale-105 shadow-lg"
                                              : ""
                                          }`}
                                        >
                                          <div className="flex items-center space-x-3 flex-1">
                                            <div className="relative">
                                              <motion.input
                                                type="checkbox"
                                                checked={item.isCompleted}
                                                onChange={() =>
                                                  handleToggleComplete(
                                                    checklist.id,
                                                    item.id
                                                  )
                                                }
                                                className={`h-5 w-5 rounded border-2 transition-all duration-200 ${
                                                  item.isCompleted
                                                    ? "bg-green-500 border-green-500 text-white"
                                                    : "border-gray-300 hover:border-[#EED7C4]"
                                                } focus:ring-2 focus:ring-[#EED7C4] focus:ring-offset-1`}
                                                disabled={
                                                  updatingItemId === item.id
                                                }
                                                whileHover={{ scale: 1.1 }}
                                                whileTap={{ scale: 0.9 }}
                                              />
                                              {updatingItemId === item.id && (
                                                <div className="absolute inset-0 flex items-center justify-center">
                                                  <div className="w-3 h-3 border-2 border-[#EED7C4] border-t-transparent rounded-full animate-spin"></div>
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
                                                  <span>
                                                    {formatDueDate(
                                                      item.dueDate
                                                    )}
                                                  </span>
                                                </div>
                                              )}
                                            </div>
                                          </div>

                                          <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                                            <motion.button
                                              whileHover={{ scale: 1.1 }}
                                              whileTap={{ scale: 0.9 }}
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                // Handle edit
                                              }}
                                              className="p-1 text-gray-400 hover:text-blue-500 transition-colors duration-200"
                                            >
                                              <Edit className="h-4 w-4" />
                                            </motion.button>
                                            <motion.button
                                              whileHover={{ scale: 1.1 }}
                                              whileTap={{ scale: 0.9 }}
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                deleteItem(
                                                  checklist.id,
                                                  item.id
                                                );
                                              }}
                                              className="p-1 text-gray-400 hover:text-red-500 transition-colors duration-200"
                                            >
                                              <Trash className="h-4 w-4" />
                                            </motion.button>
                                          </div>
                                        </motion.div>
                                      );
                                    }
                                  )}
                                </AnimatePresence>
                              )}

                              {/* Add Sub-task Button */}
                              {isAddingSubItem &&
                              selectedChecklistId === checklist.id ? (
                                <AddChecklistItem
                                  onSave={handleAddSubItem}
                                  onCancel={() => setIsAddingSubItem(false)}
                                  isOpen={isAddingSubItem}
                                />
                              ) : (
                                <motion.div
                                  initial={{ opacity: 0, y: 10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ delay: 0.2 }}
                                >
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="w-full mt-3 border-2 border-dashed border-gray-300 dark:border-gray-600 text-gray-500 hover:text-[#EED7C4] hover:border-[#EED7C4] transition-all duration-200"
                                    onClick={() => {
                                      setIsAddingSubItem(true);
                                      setSelectedChecklistId(checklist.id);
                                    }}
                                  >
                                    <Plus className="h-4 w-4 mr-2" />
                                    Add Sub-task
                                  </Button>
                                </motion.div>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          )}
        </>
      )}

      {/* Modals */}
      {isAddingChecklist && (
        <AddChecklist
          onSave={handleAddChecklist}
          onCancel={() => setIsAddingChecklist(false)}
          isOpen
          setIsOpen={setIsAddingChecklist}
          onClose={() => setIsAddingChecklist(false)}
        />
      )}

      {isAddingItem && (
        <AddChecklistItem
          onSave={handleAddItem}
          onCancel={() => setIsAddingItem(false)}
          isOpen={isAddingItem}
        />
      )}
    </div>
  );
}
