import { Metadata } from "next";
import { Suspense } from "react";
import { ChecklistView } from "@/components/dashboards/customer/checklist/ChecklistView";
import { ChecklistSkeleton } from "@/components/dashboards/customer/checklist/ChecklistSkeleton";
import { AddItemButton } from "@/components/dashboards/customer/checklist/AddItemButton";

export const metadata: Metadata = {
  title: "Wedding Checklist | Wedding Marketplace",
  description: "Plan and track your wedding tasks",
  keywords: ["wedding checklist", "wedding planning", "vendor tasks"],
};

export default function ChecklistPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Wedding Checklist</h1>
          <p className="text-muted-foreground">
            Track and manage all your wedding planning tasks
          </p>
        </div>
        <AddItemButton />
      </div>

      <Suspense fallback={<ChecklistSkeleton />}>
        <ChecklistView />
      </Suspense>
    </div>
  );
}
