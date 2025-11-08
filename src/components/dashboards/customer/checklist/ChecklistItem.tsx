"use client";

import { motion } from "framer-motion";
import { Check, Clock, Trash2, Edit2, Star, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  ChecklistItemType as ChecklistItemType,
  Checklist,
} from "@/types/checklist";
import { EditChecklistItem } from "./EditChecklistItem";
import { useRouter } from "next/navigation";
import { VendorBadge } from "@/components/vendors/VendorBadge";
import { useState } from "react";
import { useToast } from "@/components/toast-provider";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { formatDistanceToNow, format } from "date-fns";

const itemVariants = {
  hidden: { opacity: 0, y: -10 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.05,
      type: "spring",
      stiffness: 500,
      damping: 30,
      duration: 0.5,
    },
  }),
  exit: { opacity: 0, x: -50 },
  hover: { scale: 1.01, boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.1)" },
};

interface ChecklistItemProps {
  checklist: Checklist;
  item: ChecklistItemType;
  index: number;
  onToggleComplete: (checklistId: string, itemId: string) => void;
  onUpdate: (checklistId: string, item: ChecklistItemType) => Promise<void>;
  onDelete: (checklistId: string, itemId: string) => Promise<void>;
  onAddItem?: (
    checklistId: string,
    item: Omit<ChecklistItemType, "id">
  ) => Promise<void>;
}

export function ChecklistItem({
  checklist,
  item,
  index,
  onToggleComplete,
  onUpdate,
  onDelete,
  onAddItem,
}: ChecklistItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const formattedDueDate = item.dueDate
    ? format(new Date(item.dueDate), "MMM dd")
    : null;

  const isOverdue =
    item.dueDate && !item.isCompleted && new Date(item.dueDate) < new Date();
  const timeLeft = item.dueDate
    ? formatDistanceToNow(new Date(item.dueDate), { addSuffix: true })
    : null;

  const handleVendorClick = () => {
    if (item.vendor) {
      router.push(`/vendors/${item.vendor.id}`);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await onDelete(checklist.id, item.id);
      toast({
        message: "Task deleted successfully",
        type: "success",
      });
    } catch (error) {
      toast({
        message:
          error instanceof Error ? error.message : "Failed to delete task",
        type: "error",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <motion.div
      layout
      custom={index}
      initial="hidden"
      animate="visible"
      exit="exit"
      variants={itemVariants}
      whileHover="hover"
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      className={cn(
        "flex flex-col rounded-lg border relative overflow-hidden",
        item.isCompleted
          ? "bg-muted border-muted-foreground/20"
          : "bg-background border-border",
        isOverdue && "border-red-500/30 bg-red-50/50"
      )}
    >
      {/* Priority indicator */}
      {item.priority === "HIGH" && (
        <div className="absolute top-0 left-0 w-1 h-full bg-red-500 rounded-l-md"></div>
      )}
      {item.priority === "MEDIUM" && (
        <div className="absolute top-0 left-0 w-1 h-full bg-yellow-500 rounded-l-md"></div>
      )}

      <div className="flex items-start p-4">
        <button
          onClick={() => onToggleComplete(checklist.id, item.id)}
          className={cn(
            "flex-shrink-0 h-5 w-5 rounded-full border flex items-center justify-center mt-1 transition-colors",
            item.isCompleted
              ? "bg-[#EED7C4] border-[#EED7C4] text-white"
              : "border-muted-foreground/30 hover:border-pink-300",
            isOverdue && "border-red-500"
          )}
          aria-label={item.isCompleted ? "Mark incomplete" : "Mark complete"}
        >
          {item.isCompleted && <Check className="h-3 w-3" />}
        </button>

        <div className="ml-3 flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h3
              className={cn(
                "text-sm font-medium truncate",
                item.isCompleted && "text-muted-foreground line-through"
              )}
            >
              {item.title}
              {item.priority === "HIGH" && (
                <span className="ml-2 text-xs text-red-500">URGENT</span>
              )}
            </h3>

            <div className="flex items-center gap-2 shrink-0">
              {formattedDueDate && (
                <Popover>
                  <PopoverTrigger>
                    <Badge
                      variant={
                        isOverdue
                          ? "destructive"
                          : item.isCompleted
                          ? "outline"
                          : "default"
                      }
                      className="flex items-center text-xs"
                    >
                      {isOverdue ? (
                        <AlertCircle className="h-3 w-3 mr-1" />
                      ) : (
                        <Clock className="h-3 w-3 mr-1" />
                      )}
                      {formattedDueDate}
                    </Badge>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-2 text-sm">
                    Due {timeLeft}
                  </PopoverContent>
                </Popover>
              )}
              {item.isImportant && (
                <Star className="h-4 w-4 text-yellow-500 fill-yellow-300" />
              )}
            </div>
          </div>

          {item.notes && (
            <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
              {item.notes}
            </p>
          )}

          {item.vendor && (
            <div className="mt-2">
              <VendorBadge vendor={item.vendor} onClick={handleVendorClick} />
            </div>
          )}
        </div>

        <motion.div
          className="ml-4 flex gap-1"
          animate={{
            opacity: isHovered ? 1 : 0.7,
            transition: { duration: 0.2 },
          }}
        >
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 hover:bg-pink-100/50"
            onClick={() => setIsEditing(true)}
          >
            <Edit2 className="h-4 w-4 text-[#EED7C4]" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 hover:bg-red-100/50"
            onClick={handleDelete}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <div className="h-4 w-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <Trash2 className="h-4 w-4 text-red-500" />
            )}
          </Button>
        </motion.div>
      </div>

      {onAddItem && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="px-4 pb-4"
        >
          <div className="ml-8 pl-4 border-l-2 border-gray-200 space-y-3">
            {checklist.items
              .filter((i) => i.id !== item.id && i.checklistId === item.id)
              .map((subItem, subIndex) => (
                <ChecklistItem
                  key={subItem.id}
                  checklist={checklist}
                  item={subItem}
                  index={subIndex}
                  onToggleComplete={onToggleComplete}
                  onUpdate={onUpdate}
                  onDelete={onDelete}
                />
              ))}
          </div>
        </motion.div>
      )}

      {isEditing && (
        <EditChecklistItem
          item={item}
          onSave={async (updatedItem) => {
            try {
              await onUpdate(checklist.id, updatedItem);
              toast({
                message: "Task updated successfully",
                type: "success",
              });
              setIsEditing(false);
            } catch (error) {
              toast({
                message:
                  error instanceof Error
                    ? error.message
                    : "Failed to update task",
                type: "error",
              });
            }
          }}
          onCancel={() => setIsEditing(false)}
          onClose={() => setIsEditing(false)}
          isOpen={isEditing}
        />
      )}
    </motion.div>
  );
}
