import { Metadata } from "next";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { SearchInput } from "@/components/ui/search-input";
import { BookingStatsCards } from "@/components/dashboards/shared/BookingStatsCards";
import { BookingManagementTable } from "@/components/dashboards/admin/BookingManagementTable";

export const metadata: Metadata = {
  title: "Booking Management | Admin Dashboard",
  description: "View and manage all platform bookings",
};

export default function AdminBookingsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <h1 className="text-2xl font-bold">Booking Management</h1>
        <div className="flex items-center space-x-2">
          <DateRangePicker />
          <SearchInput placeholder="Search bookings..." className="max-w-xs" />
        </div>
      </div>

      <BookingStatsCards />
      <BookingManagementTable />
    </div>
  );
}
