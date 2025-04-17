import { Metadata } from "next";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookingTable } from "@/components/dashboards/shared/BookingTable";
import { BookingStatsCards } from "@/components/dashboards/shared/BookingStatsCards";

export const metadata: Metadata = {
  title: "My Bookings | Wedding Marketplace",
  description: "View and manage your bookings",
};

export default function CustomerBookingsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">My Bookings</h1>

      <BookingStatsCards />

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
