import { Metadata } from "next";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SearchInput } from "@/components/ui/search-input";
import { VendorStatsCards } from "@/components/dashboards/admin/VendorStatsCards";
import { VendorManagementTable } from "@/components/dashboards/admin/VendorManagementTable";

export const metadata: Metadata = {
  title: "Vendor Management | Admin Dashboard",
  description: "Manage wedding vendors on the platform",
};

export default function AdminVendorsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <h1 className="text-2xl font-bold">Vendor Management</h1>
        <SearchInput placeholder="Search vendors..." className="max-w-xs" />
      </div>

      <VendorStatsCards />

      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">All Vendors</TabsTrigger>
          <TabsTrigger value="pending">Pending Approval</TabsTrigger>
          <TabsTrigger value="featured">Featured</TabsTrigger>
          <TabsTrigger value="suspended">Suspended</TabsTrigger>
        </TabsList>
        <TabsContent value="all">
          <VendorManagementTable tab={"all"} />
        </TabsContent>
        <TabsContent value="pending">
          <VendorManagementTable tab={"pending"} />
        </TabsContent>
        <TabsContent value="featured">
          <VendorManagementTable tab={"featured"} />
        </TabsContent>
        <TabsContent value="suspended">
          <VendorManagementTable tab={"suspended"} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
