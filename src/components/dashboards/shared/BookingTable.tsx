"use client";

import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/ui/tables/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MoreHorizontal } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { BookingWithRelations } from "@/types";
import { useEffect, useState } from "react";
import axios from "axios";

interface VendorBookingTableProps {
  status?: "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED";
}

export function BookingTable({ status }: VendorBookingTableProps) {
  const [bookings, setBookings] = useState<BookingWithRelations[]>([]);
  const [loading, setLoading] = useState(true);

  const columns: ColumnDef<BookingWithRelations>[] = [
    {
      accessorKey: "customer",
      header: "Customer",
      cell: ({ row }) => row.original.user.name,
    },
    {
      accessorKey: "service",
      header: "Service",
      cell: ({ row }) => row.original.service.name,
    },
    {
      accessorKey: "date",
      header: "Date & Time",
      cell: ({ row }) => (
        <div>
          <div>{new Date(row.original.date).toLocaleDateString()}</div>
          <div className="text-sm text-gray-500">
            {row.original.startTime} - {row.original.endTime}
          </div>
        </div>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <Badge
          variant={
            row.original.status === "CONFIRMED"
              ? "secondary"
              : row.original.status === "PENDING"
              ? "outline"
              : "destructive"
          }
        >
          {row.original.status}
        </Badge>
      ),
    },
    {
      accessorKey: "amount",
      header: "Amount",
      cell: ({ row }) => `$${row.original.amount.toFixed(2)}`,
    },
    {
      id: "actions",
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>View Details</DropdownMenuItem>
            {row.original.status === "PENDING" && (
              <>
                <DropdownMenuItem>Confirm Booking</DropdownMenuItem>
                <DropdownMenuItem>Decline Booking</DropdownMenuItem>
              </>
            )}
            {row.original.status === "CONFIRMED" && (
              <DropdownMenuItem>Mark as Completed</DropdownMenuItem>
            )}
            <DropdownMenuItem className="text-red-600">
              Cancel Booking
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const res = await axios.get(
          `/api/vendor/bookings?status=${status || "all"}`
        );
        if (res.data.success) {
          setBookings(res.data.data);
        }
      } catch (error) {
        console.error("Failed to fetch bookings", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [status]);

  return loading ? (
    <p>Loading bookings...</p>
  ) : (
    <DataTable columns={columns} data={bookings} pagination />
  );
}
