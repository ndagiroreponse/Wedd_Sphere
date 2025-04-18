import { Metadata } from "next";
import StatsOverview from "@/components/dashboards/admin/StatsOverview";
import RecentActivities from "@/components/dashboards/admin/RecentActivities";
import UserRegistrationsChart from "@/components/dashboards/admin/UserRegistrationsChart";
import PlatformHealth from "@/components/dashboards/admin/PlatformHealth";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Admin Dashboard | Wedding Vendor Marketplace",
  description: "Admin dashboard overview",
};

export default function AdminDashboard() {
  return (
    <div className="space-y-6">
      <Suspense fallback={<Skeleton className="h-32 w-full" />}>
        <StatsOverview />
      </Suspense>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Suspense fallback={<Skeleton className="h-80 w-full" />}>
            <UserRegistrationsChart />
          </Suspense>
        </div>
        <div>
          <Suspense fallback={<Skeleton className="h-80 w-full" />}>
            <PlatformHealth />
          </Suspense>
        </div>
      </div>

      <Suspense fallback={<Skeleton className="h-80 w-full" />}>
        <RecentActivities />
      </Suspense>
    </div>
  );
}
