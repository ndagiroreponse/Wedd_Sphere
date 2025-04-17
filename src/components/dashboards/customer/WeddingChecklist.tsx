"use client";

import { AnimatePresence } from "framer-motion";
import { ChecklistItem } from "@/components/checklist/checklist-item";
import { useChecklist } from "@/hooks/useChecklist";

export function WeddingChecklist() {
  const { checklist, toggleComplete, deleteItem } = useChecklist();

  return (
    <div className="space-y-3">
      <AnimatePresence>
        {checklist.map((item) => (
          <ChecklistItem
            key={item.id}
            {...item}
            onToggleComplete={toggleComplete}
            onEdit={() => {}}
            onDelete={deleteItem}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
