"use client";

import React, { useEffect, useState } from "react";
import Card from "@/components/ui/cards/Card";
import { CalendarDays } from "lucide-react";
import { DataTable } from "@/components/ui/tables/data-table";
import { useToast } from "@/components/toast-provider";
import { BookingWithRelations } from "@/types";

const UpcomingBookings = () => {
  const [bookings, setBookings] = useState<BookingWithRelations[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/customer/bookings");
        if (!response.ok) throw new Error("Failed to fetch bookings");
        const { data } = await response.json();
        setBookings(data);
      } catch (error) {
        toast({
          message:
            error instanceof Error ? error.message : "Failed to load bookings",
          type: "error",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [toast]);

  const columns = [
    { header: "Vendor" },
    { header: "Date" },
    { header: "Status" },
    { header: "Amount" },
  ];

  if (loading) {
    return (
      <Card
        title="Upcoming Bookings"
        icon={<CalendarDays className="h-5 w-5" />}
      >
        <div className="h-64 animate-pulse"></div>
      </Card>
    );
  }

  return (
    <Card title="Upcoming Bookings" icon={<CalendarDays className="h-5 w-5" />}>
      <DataTable
        columns={columns}
        data={bookings.map((booking) => [
          booking.user?.businessName || "Unknown Vendor",
          new Date(booking.date).toLocaleDateString(),
          <span
            key={booking.id}
            className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
              booking.status === "CONFIRMED"
                ? "bg-green-100 text-green-800"
                : "bg-yellow-100 text-yellow-800"
            }`}
          >
            {booking.status}
          </span>,
          `$${booking.amount.toFixed(2)}`,
        ])}
      />
      {bookings.length === 0 && (
        <p className="text-center text-gray-500 py-8">No upcoming bookings</p>
      )}
    </Card>
  );
};

export default UpcomingBookings;
