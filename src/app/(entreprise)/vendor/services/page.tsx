import { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { CreateServiceForm } from "@/components/dashboards/services/CreateServiceForm";
import { ServiceStatsCards } from "@/components/dashboards/vendor/ServiceStatsCards";
import { ServiceManagementTable } from "@/components/dashboards/vendor/ServiceManagementTable";

export const metadata: Metadata = {
  title: "Services | Vendor Dashboard",
  description: "Manage your services and packages",
};

export default function VendorServicesPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <h1 className="text-2xl font-bold">Your Services</h1>
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Service
            </Button>
          </DialogTrigger>
          <CreateServiceForm />
        </Dialog>
      </div>

      <ServiceStatsCards />
      <ServiceManagementTable />
    </div>
  );
}
