import { Metadata } from "next";
import WeddingCountdown from "@/components/dashboards/customer/WeddingCountdown";
import PlanningProgress from "@/components/dashboards/customer/PlanningProgress";
import VendorRecommendations from "@/components/dashboards/customer/VendorRecommendations";
import UpcomingBookings from "@/components/dashboards/customer/UpcomingBookings";
import BudgetTracker from "@/components/dashboards/customer/BudgetTracker";

export const metadata: Metadata = {
  title: "My Wedding Dashboard | Wedding Vendor Marketplace",
  description: "Manage your wedding planning in one place",
};

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
        Wedding Planning Dashboard
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <WeddingCountdown />
          <div className="shadow shadow-black rounded-md">
            <PlanningProgress />
          </div>
        </div>
        <div className="shadow shadow-black rounded-md">
          <BudgetTracker />
        </div>
      </div>

      <VendorRecommendations />
      <UpcomingBookings />
    </div>
  );
}
