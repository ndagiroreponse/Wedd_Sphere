import { Metadata } from "next";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { PlatformAnalytics } from "@/components/dashboards/admin/PlatformAnalytics";
import { UserGrowthChart } from "@/components/dashboards/admin/UserGrowthChart";
import { VendorPerformance } from "@/components/dashboards/admin/VendorPerformance";
import { RevenueReports } from "@/components/dashboards/admin/RevenueReports";

export const metadata: Metadata = {
  title: "Reports | Admin Dashboard",
  description: "Platform analytics and reports",
};

export default function AdminReportsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <h1 className="text-2xl font-bold">Platform Reports</h1>
        <DateRangePicker />
      </div>

      <PlatformAnalytics />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <UserGrowthChart />
        <VendorPerformance />
      </div>

      <RevenueReports />
    </div>
  );
}
