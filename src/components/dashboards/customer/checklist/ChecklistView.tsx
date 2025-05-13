"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Plus } from "lucide-react";
import { useChecklist } from "@/hooks/useChecklist";
import { Button } from "@/components/ui/button";
import { ChecklistProgress } from "./ChecklistProgress";
import { ChecklistItem } from "./ChecklistItem";
import { EmptyChecklist } from "./EmptyChecklist";
import { ChecklistFilters } from "./ChecklistFilters";
import { ChecklistStats } from "./ChecklistStats";
import { AddChecklistItem } from "./AddChecklistItem";
import { useToast } from "@/components/toast-provider";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";
import { AddChecklist } from "./AddChecklist";
import { AddChecklistItemType, AddParentChecklist } from "@/types/checklist";

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

export function ChecklistView() {
  const {
    checklists,
    progress,
    filters,
    setFilters,
    toggleComplete,
    deleteItem,
    updateItem,
    addItem,
    addChecklist,
    isLoading,
  } = useChecklist();
  const [isAddingChecklist, setIsAddingChecklist] = useState(false);
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [isAddingSubItem, setIsAddingSubItem] = useState(false);
  const [selectedChecklistId, setselectedChecklistId] = useState<string>("");

  const { toast } = useToast();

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
      // Add to the first checklist by default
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

  return (
    <div className="space-y-6">
      {isLoading && (
        <div className="space-y-4">
          <div className="flex justify-between">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-32 w-full" />
            ))}
          </div>
          <Skeleton className="h-8 w-full" />
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-20 w-full" />
            ))}
          </div>
        </div>
      )}

      <ChecklistStats />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <ChecklistProgress value={progress} />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <ChecklistFilters filters={filters} onFilterChange={setFilters} />
      </motion.div>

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

      {!isLoading && checklists.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <EmptyChecklist />
        </motion.div>
      ) : (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="space-y-4 min-h-[200px] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          <AnimatePresence>
            {checklists.map((checklist) => (
              <motion.div
                key={checklist.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.2 }}
                className="bg-white rounded-lg shadow-sm border p-4"
              >
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-semibold">{checklist.title}</h2>

                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">
                      {checklist.items &&
                        checklist.items.filter((i) => i.isCompleted)
                          .length}{" "}
                      / {checklist.items && checklist.items.length} completed
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  {checklist.items && checklist.items.length === 0 ? (
                    <div className="text-center py-4 text-muted-foreground">
                      No tasks in this checklist
                    </div>
                  ) : (
                    <AnimatePresence>
                      {checklist.items &&
                        checklist.items.map((item, index) => (
                          <ChecklistItem
                            key={item.id}
                            checklist={checklist}
                            item={item}
                            index={index}
                            onToggleComplete={toggleComplete}
                            onUpdate={updateItem}
                            onDelete={deleteItem}
                            onAddItem={addItem}
                          />
                        ))}
                    </AnimatePresence>
                  )}
                </div>

                {isAddingSubItem ? (
                  <AddChecklistItem
                    onSave={handleAddSubItem}
                    onCancel={() => setIsAddingSubItem(false)}
                    isOpen={isAddingSubItem}
                  />
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-blue-600 shadow shadow-black bg-pink-400 mt-2"
                    onClick={() => {
                      setIsAddingSubItem(true);
                      setselectedChecklistId(checklist.id);
                    }}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Sub-task
                  </Button>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
