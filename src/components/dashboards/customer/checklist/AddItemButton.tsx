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
      const res = await addParentChecklist(item);
      if (!res) {
        throw new Error("Failed to add new item");
      }

      toast({
        message: "Item added successfully",
        type: "success",
      });
      setIsAdding(false);
    } catch (error) {
      toast({
        message:
          error instanceof Error ? error.message : "Failed to Add new task",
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
          className="bg-gradient-to-r from-[#EED7C4] to-purple-600 hover:from-[#EED7C4] hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all duration-200"
        >
          <UserPlus className="mr-2 h-6 w-6 font-bold" />
          Add A New Item
        </Button>
      )}
    </>
  );
}
