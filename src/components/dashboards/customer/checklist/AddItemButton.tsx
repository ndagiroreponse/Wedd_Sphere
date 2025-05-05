"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { UserPlus } from "lucide-react";
import { useChecklist } from "@/hooks/useChecklist";
import { useToast } from "@/components/toast-provider";
import { AddParentChecklist } from "@/types/checklist";
import { AddChecklist } from "./AddChecklist";

export function AddItemButton() {
  const [isAdding, setIsAdding] = useState(false);
  const { addParentChecklist } = useChecklist();
  const { toast } = useToast();

  const handleSave = async (item: AddParentChecklist) => {
    try {
      await addParentChecklist(item);
      toast({
        message: "Item added successfully",
        type: "success",
      });
      setIsAdding(false);
    } catch (error) {
      toast({
        message: error instanceof Error ? error.message : "Failed to add item",
        type: "error",
      });
    }
  };

  return (
    <>
      {isAdding ? (
        <AddChecklist
          onSave={handleSave}
          onCancel={() => setIsAdding(false)}
          isOpen={isAdding}
          setIsOpen={setIsAdding}
          onClose={() => setIsAdding(false)}
        />
      ) : (
        <Button
          variant="secondary"
          onClick={() => setIsAdding(true)}
          className="text-lg font-semibold shadow shadow-black"
        >
          <UserPlus className="mr-2 h-6 w-6 font-bold" />
          Add A New Item
        </Button>
      )}
    </>
  );
}
