import { Metadata } from "next";
import StatsOverview from "@/components/dashboards/admin/StatsOverview";
import RecentActivities from "@/components/dashboards/admin/RecentActivities";
import UserRegistrationsChart from "@/components/dashboards/admin/UserRegistrationsChart";
import PlatformHealth from "@/components/dashboards/admin/PlatformHealth";

export const metadata: Metadata = {
  title: "Admin Dashboard | Wedding Vendor Marketplace",
  description: "Admin dashboard overview",
};

export default function AdminDashboard() {
  return (
    <div className="space-y-6">
      <StatsOverview />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <UserRegistrationsChart />
        </div>
        <div>
          <PlatformHealth />
        </div>
      </div>

      <RecentActivities />
    </div>
  );
}
