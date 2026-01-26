import { Metadata } from "next";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { VendorStatsCards } from "@/components/dashboards/admin/VendorStatsCards";
import { VendorManagementTable } from "@/components/dashboards/admin/VendorManagementTable";

export const metadata: Metadata = {
  title: "Vendor Management | Admin Dashboard",
  description: "Manage wedding vendors on the platform",
};

export default function AdminVendorsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Vendor Management</h1>
      </div>

      <VendorStatsCards />

      <Tabs defaultValue="all" className="space-y-6">
        <TabsList>
          <TabsTrigger value="all">All Vendors</TabsTrigger>
          <TabsTrigger value="pending">Pending Approval</TabsTrigger>
          <TabsTrigger value="featured">Featured</TabsTrigger>
          <TabsTrigger value="suspended">Suspended</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          <VendorManagementTable tab="all" />
        </TabsContent>

        <TabsContent value="pending" className="space-y-4">
          <VendorManagementTable tab="pending" />
        </TabsContent>

        <TabsContent value="featured" className="space-y-4">
          <VendorManagementTable tab="featured" />
        </TabsContent>

        <TabsContent value="suspended" className="space-y-4">
          <VendorManagementTable tab="suspended" />
        </TabsContent>
      </Tabs>
    </div>
  );
}
