import { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { AddChecklistItemForm } from "@/components/dashboards/customer/AddChecklistItemForm";
import { ChecklistProgress } from "@/components/dashboards/customer/ChecklistProgress";
import { WeddingChecklist } from "@/components/dashboards/customer/WeddingChecklist";

export const metadata: Metadata = {
  title: "Wedding Checklist | Wedding Marketplace",
  description: "Plan and track your wedding tasks",
};

export default function ChecklistPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <h1 className="text-2xl font-bold">Wedding Checklist</h1>
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Item
            </Button>
          </DialogTrigger>
          <AddChecklistItemForm />
        </Dialog>
      </div>

      <ChecklistProgress />
      <WeddingChecklist />
    </div>
  );
}
