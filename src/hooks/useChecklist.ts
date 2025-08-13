"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import {
  Checklist,
  ChecklistItemType,
  ChecklistFilters,
  AddParentChecklist,
  AddChecklistItemType,
} from "@/types/checklist";
import { useToast } from "@/components/toast-provider";

export function useChecklist() {
  const { data: session } = useSession();
  const [checklists, setChecklists] = useState<Checklist[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState<ChecklistFilters>({
    search: "",
    status: "all",
    priority: "all",
    category: "all",
  });
  const { toast } = useToast();

  // Calculate overall progress
  const progress = checklists.length
    ? Math.round(
        (checklists
          .flatMap((c) => c.items)
          .filter((item) => (item?.isCompleted ? item?.isCompleted : false))
          .length /
          checklists.flatMap((c) => c.items).length) *
          100
      )
    : 0;

  // Fetch checklists from API
  useEffect(() => {
    if (!session?.user?.id) return;

    const fetchChecklists = async () => {
      try {
        setIsLoading(true);
        const res = await fetch(`/api/customer/checklist`);

        if (!res.ok) throw new Error("Failed to fetch checklist data");

        const data = await res.json();
        setChecklists(data.data || []);
      } catch (error) {
        console.error("Failed to fetch checklists:", error);
        toast({
          message:
            error instanceof Error
              ? error.message
              : "Failed to fetch checklists",
          type: "error",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchChecklists();
  }, [session, toast]);

  // Filter checklist items
  const filteredChecklists = checklists.map((checklist) => ({
    ...checklist,
    items:
      checklist.items &&
      checklist.items.filter((item) => {
        // Search filter
        if (
          filters.search &&
          !item.title.toLowerCase().includes(filters.search.toLowerCase()) &&
          !item.notes?.toLowerCase().includes(filters.search.toLowerCase())
        ) {
          return false;
        }

        // Status filter
        if (filters.status === "completed" && !item.isCompleted) return false;
        if (filters.status === "pending" && item.isCompleted) return false;

        // Priority filter
        if (filters.priority !== "all" && item.priority !== filters.priority) {
          return false;
        }

        // Category filter
        if (filters.category !== "all" && item.category !== filters.category) {
          return false;
        }

        return true;
      }),
  }));

  // Toggle completion status
  const toggleComplete = async (checklistId: string, itemId: string) => {
    try {
      const checklist = checklists.find((c) => c.id === checklistId);
      const item = checklist?.items.find((i) => i.id === itemId);
      if (!item) return;

      const updatedItem = { ...item, isCompleted: !item.isCompleted };

      const res = await fetch(`/api/customer/checklist/items/${itemId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedItem),
      });

      if (!res.ok) throw new Error("Failed to update item");

      setChecklists(
        checklists.map((c) => ({
          ...c,
          items: c.items.map((i) => (i.id === itemId ? updatedItem : i)),
        }))
      );
    } catch (error) {
      console.error("Failed to update item:", error);
      toast({
        message:
          error instanceof Error ? error.message : "Failed to update task",
        type: "error",
      });
    }
  };

  // Update checklist item
  const updateItem = async (
    checklistId: string,
    updatedItem: ChecklistItemType
  ) => {
    try {
      const res = await fetch(
        `/api/customer/checklist/items/${updatedItem.id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updatedItem),
        }
      );

      if (!res.ok) throw new Error("Failed to update item");

      setChecklists(
        checklists.map((c) => ({
          ...c,
          items: c.items.map((i) =>
            i.id === updatedItem.id ? updatedItem : i
          ),
        }))
      );
    } catch (error) {
      console.error("Failed to update item:", error);
      if (error instanceof Error) {
        toast({
          message: error.message,
          type: "error",
        });
      }
      throw error;
    }
  };

  // Delete checklist item
  const deleteItem = async (checklistId: string, itemId: string) => {
    try {
      const res = await fetch(`/api/customer/checklist/items/${itemId}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Failed to delete item");

      setChecklists(
        checklists.map((c) => ({
          ...c,
          items: c.items.filter((i) => i.id !== itemId),
        }))
      );
    } catch (error) {
      console.error("Failed to delete item:", error);
      if (error instanceof Error) {
        toast({
          message: error.message,
          type: "error",
        });
      }
      throw error;
    }
  };

  // Add new checklist item
  const addItem = async (
    checklistId: string,
    item: Omit<AddChecklistItemType, "id">
  ) => {
    try {
      const res = await fetch("/api/customer/checklist/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...item, checklistId }),
      });

      if (!res.ok) throw new Error("Failed to Add new task");

      const newItem = await res.json();

      setChecklists(
        checklists.map((c) =>
          c.id === checklistId ? { ...c, items: [...c.items, newItem] } : c
        )
      );

      return newItem;
    } catch (error) {
      console.error("Failed to Add new task:", error);
      if (error instanceof Error) {
        toast({
          message: error.message,
          type: "error",
        });
      }
      throw error;
    }
  };

  // Add new checklist
  const addChecklist = async (
    checklist: Omit<AddParentChecklist, "id" | "items"> & {
      items?: Omit<AddChecklistItemType, "id">[];
    }
  ) => {
    try {
      const res = await fetch("/api/customer/checklist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(checklist),
      });

      if (!res.ok) throw new Error("Failed to create checklist");

      const newChecklist = await res.json();
      setChecklists([...checklists, newChecklist]);
      return newChecklist;
    } catch (error) {
      console.error("Failed to create checklist:", error);
      if (error instanceof Error) {
        toast({
          message: error.message,
          type: "error",
        });
      }
      throw error;
    }
  };

  // Add a parent checklist
  const addParentChecklist = async (checklist: AddParentChecklist) => {
    try {
      const res = await fetch("/api/customer/checklist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(checklist),
      });

      if (!res.ok) throw new Error("Failed to create checklist");

      const newChecklist = await res.json();
      setChecklists([...checklists, newChecklist]);

      return newChecklist;
    } catch (error) {
      console.error("Failed to create checklist:", error);
      if (error instanceof Error) {
        toast({
          message: error.message,
          type: "error",
        });
      }
      throw error;
    }
  };

  return {
    checklists: filteredChecklists,
    progress,
    filters,
    setFilters,
    isLoading,
    toggleComplete,
    updateItem,
    deleteItem,
    addItem,
    addChecklist,
    addParentChecklist,
  };
}
