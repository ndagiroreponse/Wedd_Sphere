"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Calendar as CalendarUI } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Vendor } from "@/types/vendor";
import { ChecklistItemType as ChecklistItemType } from "@/types/checklist";
import { VendorSelector } from "@/components/vendors/VendorSelector";
import { Modal } from "@/components/ui/modal";

interface EditChecklistItemProps {
  item: ChecklistItemType;
  onSave: (item: ChecklistItemType) => void;
  onCancel: () => void;
  onClose: () => void;
  isOpen: boolean;
  setIsOpen?: (isOpen: boolean) => void;
}

export function EditChecklistItem({
  item,
  onSave,
  onCancel,
  onClose,
  isOpen,
  setIsOpen,
}: EditChecklistItemProps) {
  const [title, setTitle] = useState(item.title);
  const [notes, setNotes] = useState(item.notes || "");
  const [dueDate, setDueDate] = useState<Date | undefined>(
    item.dueDate ? new Date(item.dueDate) : undefined
  );
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(
    item.vendor || null
  );

  const handleSave = () => {
    onSave({
      ...item,
      title,
      notes,
      dueDate: dueDate?.toISOString(),
      vendor: selectedVendor || undefined,
    });

    if (setIsOpen) {
      setIsOpen(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Checklist Item"
      size="3xl"
    >
      <motion.div
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: "auto" }}
        exit={{ opacity: 0, height: 0 }}
        transition={{ duration: 0.2 }}
        className="p-4 rounded-lg border bg-background"
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-3xl uppercase font-bold text-black">
              Task Title
            </label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter task title"
              className="py-8 text-2xl font-semibold text-[#EED7C4]"
            />
          </div>

          <div className="space-y-2">
            <label className="text-2xl font-medium text-black">Notes</label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add details or notes"
              rows={3}
              className="text-lg font-normal text-[#EED7C4] py-8"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Due Date</label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={"outline"}
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !dueDate && "text-muted-foreground"
                    )}
                  >
                    <Calendar className="mr-2 h-4 w-4" />
                    {dueDate ? (
                      format(dueDate, "PPP")
                    ) : (
                      <span>Pick a date</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0 bg-white shadow shadow-black">
                  <CalendarUI
                    mode="single"
                    selected={dueDate}
                    onSelect={setDueDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Assigned Vendor</label>
              <VendorSelector
                selectedVendor={selectedVendor}
                onSelect={setSelectedVendor}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              className="bg-[#EED7C4] shadow shadow-black"
            >
              Save Changes
            </Button>
          </div>
        </div>
      </motion.div>
    </Modal>
  );
}
