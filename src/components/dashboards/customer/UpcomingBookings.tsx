"use client";

import React from "react";
import Card from "@/components/ui/cards/Card";
import { CalendarDays } from "lucide-react";
import { DataTable } from "@/components/ui/tables/data-table";

const bookings = [
  {
    id: "1",
    vendor: "Elegant Venues",
    date: "2023-11-15",
    status: "Confirmed",
    amount: "$5,000",
  },
  {
    id: "2",
    vendor: "Gourmet Catering",
    date: "2023-11-20",
    status: "Pending",
    amount: "$3,500",
  },
  {
    id: "3",
    vendor: "Dream Photography",
    date: "2023-12-01",
    status: "Confirmed",
    amount: "$4,000",
  },
];

const UpcomingBookings = () => {
  return (
    <Card title="Upcoming Bookings" icon={<CalendarDays className="h-5 w-5" />}>
      <DataTable
        columns={[
          { header: "Vendor" },
          { header: "Date" },
          { header: "Status" },
          { header: "Amount" },
        ]}
        data={bookings.map((booking) => [
          booking.vendor,
          new Date(booking.date).toLocaleDateString(),
          <span
            key={booking.id}
            className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
              booking.status === "Confirmed"
                ? "bg-green-100 text-green-800"
                : "bg-yellow-100 text-yellow-800"
            }`}
          >
            {booking.status}
          </span>,
          booking.amount,
        ])}
      />
    </Card>
  );
};

export default UpcomingBookings;
