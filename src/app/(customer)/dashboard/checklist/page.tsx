import { Metadata } from "next";
import { Suspense } from "react";
import { ChecklistView } from "@/components/dashboards/customer/checklist/ChecklistView";
import { ChecklistSkeleton } from "@/components/dashboards/customer/checklist/ChecklistSkeleton";

export const metadata: Metadata = {
  title: "Wedding Checklist | Wedding Marketplace",
  description: "Plan and track your wedding tasks",
  keywords: ["wedding checklist", "wedding planning", "vendor tasks"],
};

export default function ChecklistPage() {
  return (
    <div className="space-y-6">
      <Suspense fallback={<ChecklistSkeleton />}>
        <ChecklistView />
      </Suspense>
    </div>
  );
}
