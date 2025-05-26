"use client";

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
import { VendorSelector } from "@/components/vendors/VendorSelector";
import { Vendor } from "@/types/vendor";
import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { AddChecklistItemType } from "@/types/checklist";

interface AddChecklistItemProps {
  onSave: (item: AddChecklistItemType, checklistId?: string) => void;
  onCancel: () => void;
  defaultChecklistId?: string;
  defaultCategory?: string;
  defaultVendor?: Vendor | null;
  isOpen: boolean;
}

export function AddChecklistItem({
  onSave,
  onCancel,
  defaultChecklistId = "",
  defaultCategory = "",
  defaultVendor,
  isOpen,
}: AddChecklistItemProps) {
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [dueDate, setDueDate] = useState<Date | undefined>();
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(
    defaultVendor ?? null
  );
  const [category, setCategory] = useState(defaultCategory);

  console.log("AddChecklistItem rendered with default values:", {
    defaultChecklistId,
  });

  const handleSubmit = () => {
    if (!title.trim()) return;

    onSave(
      {
        title: title.trim(),
        notes: notes.trim() || undefined,
        dueDate: dueDate?.toISOString(),
        category: category || undefined,
        vendorId: selectedVendor?.id || undefined,
      },
      defaultChecklistId || undefined
    );

    // Reset form
    setTitle("");
    setNotes("");
    setDueDate(undefined);
    setSelectedVendor(defaultVendor ?? null);
    setCategory(defaultCategory);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onCancel}
      title="Add A New Checklist Item"
      size="lg"
    >
      <motion.div
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: "auto" }}
        exit={{ opacity: 0, height: 0 }}
        transition={{ duration: 0.2 }}
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Task Item Title*</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What needs to be done?"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Notes</label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add details or notes"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-white shadow px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-semibold placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="">Select category</option>
                <option value="venue">Venue</option>
                <option value="catering">Catering</option>
                <option value="photography">Photography</option>
                <option value="attire">Attire</option>
                <option value="decor">Decor</option>
                <option value="other">Other</option>
              </select>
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
            <Button
              variant="outline"
              onClick={() => {
                onCancel();
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={!title.trim()}
              className="bg-pink-600 shadow shadow-black"
            >
              Add Task
            </Button>
          </div>
        </div>
      </motion.div>
    </Modal>
  );
}
