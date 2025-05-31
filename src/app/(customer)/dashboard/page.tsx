import { Metadata } from "next";
import WeddingCountdown from "@/components/dashboards/customer/WeddingCountdown";
import PlanningProgress from "@/components/dashboards/customer/PlanningProgress";
import VendorRecommendations from "@/components/dashboards/customer/VendorRecommendations";
import UpcomingBookings from "@/components/dashboards/customer/UpcomingBookings";
import BudgetTracker from "@/components/dashboards/customer/BudgetTracker";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "My Wedding Dashboard | Wedding Vendor Marketplace",
  description: "Manage your wedding planning in one place",
};

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
        Wedding Planning Dashboard
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Suspense fallback={<Skeleton className="h-80 w-full" />}>
            <WeddingCountdown />
          </Suspense>
          <div className="shadow shadow-black rounded-md">
            {" "}
            <Suspense fallback={<Skeleton className="h-80 w-full" />}>
              <VendorRecommendations />
            </Suspense>
          </div>
        </div>
        <div className="shadow shadow-black rounded-md">
          {" "}
          <Suspense fallback={<Skeleton className="h-80 w-full" />}>
            <PlanningProgress />{" "}
          </Suspense>{" "}
          <Suspense fallback={<Skeleton className="h-80 w-full" />}>
            <BudgetTracker />
          </Suspense>
        </div>
      </div>
      <Suspense fallback={<Skeleton className="h-80 w-full" />}>
        <UpcomingBookings />
      </Suspense>
    </div>
  );
}
