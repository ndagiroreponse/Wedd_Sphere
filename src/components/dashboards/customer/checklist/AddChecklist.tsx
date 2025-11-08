"use client";

import { motion } from "framer-motion";
import { Calendar, Star, Flag, Plus, Loader } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AddChecklistItem } from "./AddChecklistItem";
import { AddChecklistItemType, AddParentChecklist } from "@/types/checklist";
import { Modal } from "@/components/ui/modal";

interface AddChecklistProps {
  onSave: (checklist: AddParentChecklist) => void;
  onCancel: () => void;
  isOpen: boolean;
  setIsOpen?: (isOpen: boolean) => void;
  onClose: () => void;
}

export function AddChecklist({
  onSave,
  onCancel,
  isOpen,
  setIsOpen,
  onClose,
}: AddChecklistProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState<Date | undefined>();
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  const [category, setCategory] = useState("");
  const [priority, setPriority] = useState<"LOW" | "MEDIUM" | "HIGH">("LOW");
  const [isImportant, setIsImportant] = useState(false);
  const [items, setItems] = useState<AddChecklistItemType[]>([]);
  const [isAddingItem, setIsAddingItem] = useState(false);

  const handleSubmit = () => {
    if (!title.trim()) return;

    onSave({
      title: title.trim(),
      description: description.trim() || undefined,
      dueDate: dueDate?.toISOString(),
      vendor: selectedVendor || undefined,
      category: category || undefined,
      priority,
      isImportant,
      items,
    });

    if (setIsOpen) {
      setIsOpen(false);
    }
  };

  const handleAddItem = (item: AddChecklistItemType) => {
    setItems([...items, item]);
    setIsAddingItem(false);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add A New Checklist"
      size="xl"
    >
      <motion.div
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: "auto" }}
        exit={{ opacity: 0, height: 0 }}
        transition={{ duration: 0.2 }}
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-lg font-semibold">Checklist Title*</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="My Wedding Checklist"
              className="text-lg font-medium"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Description</label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe this checklist"
              rows={2}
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

            <div className="space-y-2">
              <label className="text-sm font-medium">Priority</label>
              <Select
                value={priority}
                onValueChange={(value: "LOW" | "MEDIUM" | "HIGH") =>
                  setPriority(value)
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select priority" />
                </SelectTrigger>
                <SelectContent className="bg-white shadow shadow-black">
                  <SelectItem value="LOW">
                    <div className="flex items-center">
                      <Flag className="h-4 w-4 mr-2 text-gray-500" />
                      Low
                    </div>
                  </SelectItem>
                  <SelectItem value="MEDIUM">
                    <div className="flex items-center">
                      <Flag className="h-4 w-4 mr-2 text-yellow-500" />
                      Medium
                    </div>
                  </SelectItem>
                  <SelectItem value="HIGH">
                    <div className="flex items-center">
                      <Flag className="h-4 w-4 mr-2 text-red-500" />
                      High
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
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

          <div className="flex items-center space-x-2">
            <Input
              type="checkbox"
              id="important"
              checked={isImportant}
              onChange={(e) => setIsImportant(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-[#EED7C4] focus:ring-[#EED7C4]"
            />
            <label htmlFor="important" className="text-sm font-medium">
              <div className="flex items-center">
                <Star className="h-4 w-4 mr-2 text-yellow-500 fill-yellow-200" />
                Mark as important
              </div>
            </label>
          </div>

          <div className="mt-6">
            <h3 className="font-medium mb-2">Checklist Items</h3>

            <div className="space-y-3">
              {items.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="p-3 border rounded-lg bg-gray-50"
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium">{item.title}</p>
                      {item.dueDate && (
                        <p className="text-xs text-muted-foreground">
                          Due: {format(new Date(item.dueDate), "MMM dd, yyyy")}
                        </p>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-500"
                      onClick={() =>
                        setItems(items.filter((_, i) => i !== index))
                      }
                    >
                      Remove
                    </Button>
                  </div>
                </motion.div>
              ))}

              {isAddingItem ? (
                <AddChecklistItem
                  onSave={handleAddItem}
                  onCancel={() => setIsAddingItem(false)}
                  defaultCategory={category}
                  defaultVendor={selectedVendor}
                  isOpen={isAddingItem}
                />
              ) : (
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => setIsAddingItem(true)}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add new task
                </Button>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button
              variant="outline"
              onClick={onCancel}
              className="bg-[#EED7C4] shadow-sm text-white hover:bg-[#EED7C4]"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={!title.trim()}
              className="bg-white flex items-center text-[#EED7C4] hover:bg-pink-400 shadow shadow-black"
            >
              {isAddingItem && <Loader className="animate-spin mr-2" />}
              <Plus className="h-4 w-4 mr-2" />
              Create Checklist
            </Button>
          </div>
        </div>
      </motion.div>
    </Modal>
  );
}
