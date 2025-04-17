"use client";

import { useState } from "react";

interface ChecklistItem {
  id: string;
  title: string;
  isCompleted: boolean;
  dueDate?: Date;
  notes?: string;
}

export function useChecklist() {
  const [checklist, setChecklist] = useState<ChecklistItem[]>([
    {
      id: "1",
      title: "Book Venue",
      isCompleted: true,
      dueDate: new Date("2024-03-01"),
    },
    {
      id: "2",
      title: "Hire Photographer",
      isCompleted: false,
      dueDate: new Date("2024-04-15"),
    },
    {
      id: "3",
      title: "Choose Caterer",
      isCompleted: false,
      dueDate: new Date("2024-05-01"),
    },
  ]);

  const progress = Math.round(
    (checklist.filter((item) => item.isCompleted).length / checklist.length) *
      100
  );

  const toggleComplete = (id: string) => {
    setChecklist(
      checklist.map((item) =>
        item.id === id ? { ...item, isCompleted: !item.isCompleted } : item
      )
    );
  };

  const addItem = (item: Omit<ChecklistItem, "id">) => {
    setChecklist([
      ...checklist,
      {
        ...item,
        id: Math.random().toString(36).substring(2, 9),
      },
    ]);
  };

  const deleteItem = (id: string) => {
    setChecklist(checklist.filter((item) => item.id !== id));
  };

  return { checklist, progress, toggleComplete, addItem, deleteItem };
}
