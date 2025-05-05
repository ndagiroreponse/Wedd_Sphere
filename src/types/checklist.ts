import { Vendor } from "./vendor";

export interface Checklist {
  id: string;
  title: string;
  description?: string;
  items: ChecklistItemType[];
  isCompleted: boolean;
  dueDate?: string;
  category?: string;
  vendor?: Vendor;
  priority: "LOW" | "MEDIUM" | "HIGH";
  isImportant: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AddParentChecklist {
  title: string;
  description?: string;
  items: AddChecklistItemType[];
  isCompleted?: boolean;
  dueDate?: string;
  category?: string;
  vendor?: Vendor;
  priority: "LOW" | "MEDIUM" | "HIGH";
  isImportant: boolean;
}

export interface ChecklistItemType {
  id: string;
  checklistId: string;
  title: string;
  notes?: string;
  priority: "LOW" | "MEDIUM" | "HIGH";
  isImportant: boolean;
  isCompleted: boolean;
  dueDate?: string;
  category?: string;
  vendor?: Vendor;
  createdAt: Date;
  updatedAt: Date;
}

export interface AddChecklistItemType {
  title: string;
  notes?: string;
  dueDate?: string;
  category?: string;
  vendorId?: string;
}

export interface ChecklistWithItems extends Checklist {
  items: ChecklistItemType[];
}

export interface ChecklistFilters {
  search: string;
  status: "all" | "completed" | "pending";
  priority: "all" | "LOW" | "MEDIUM" | "HIGH";
  category:
    | "all"
    | "venue"
    | "catering"
    | "photography"
    | "attire"
    | "decor"
    | "other";
}
