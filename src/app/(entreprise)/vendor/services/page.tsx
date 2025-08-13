import { Metadata } from "next";
import { ServiceStatsCards } from "@/components/dashboards/vendor/ServiceStatsCards";
import { ServiceManagementTable } from "@/components/dashboards/vendor/ServiceManagementTable";
import { AddServiceButton } from "@/components/dashboards/vendor/AddServiceButton";

export const metadata: Metadata = {
  title: "Services | Vendor Dashboard",
  description: "Manage your services and packages",
};

export default function VendorServicesPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <h1 className="text-2xl font-bold">Your Services</h1>
        <AddServiceButton />
      </div>

      <ServiceStatsCards />

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Service Management</h2>
        <ServiceManagementTable />
      </div>
    </div>
  );
}
