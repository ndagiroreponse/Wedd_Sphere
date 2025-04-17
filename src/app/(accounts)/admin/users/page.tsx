import { Metadata } from "next";
import { SearchInput } from "@/components/ui/search-input";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { UserStatsCards } from "@/components/dashboards/admin/UserStatsCards";
import { UserManagementTable } from "@/components/dashboards/admin/UserManagementTable";

export const metadata: Metadata = {
  title: "User Management | Admin Dashboard",
  description: "Manage platform users",
};

export default function AdminUsersPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <h1 className="text-2xl font-bold">User Management</h1>
        <div className="flex items-center space-x-2">
          <SearchInput placeholder="Search users..." className="max-w-xs" />
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add User
          </Button>
        </div>
      </div>

      <UserStatsCards />
      <UserManagementTable />
    </div>
  );
}
