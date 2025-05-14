import { Metadata } from "next";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { BookingTable } from "@/components/dashboards/shared/BookingTable";
import { VendorBookingStatsCards } from "@/components/dashboards/vendor/VendorBookingStatsCards";

export const metadata: Metadata = {
  title: "Bookings | Vendor Dashboard",
  description: "Manage your bookings and availability",
};

export default function VendorBookingsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <h1 className="text-2xl font-bold">Your Bookings</h1>
        <DateRangePicker />
      </div>

      <VendorBookingStatsCards />

      <Tabs defaultValue="upcoming">
        <TabsList>
          <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
          <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
        </TabsList>
        <TabsContent value="upcoming">
          <BookingTable status="CONFIRMED" />
        </TabsContent>
        <TabsContent value="pending">
          <BookingTable status="PENDING" />
        </TabsContent>
        <TabsContent value="completed">
          <BookingTable status="COMPLETED" />
        </TabsContent>
        <TabsContent value="cancelled">
          <BookingTable status="CANCELLED" />
        </TabsContent>
      </Tabs>
    </div>
  );
}
