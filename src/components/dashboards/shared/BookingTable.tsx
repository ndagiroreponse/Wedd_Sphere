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

interface VendorBookingTableProps {
  status?: "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED";
}

export function BookingTable({ status }: VendorBookingTableProps) {
  const columns: ColumnDef<BookingWithRelations>[] = [
    {
      accessorKey: "customer",
      header: "Customer",
      cell: ({ row }) => row.original.customer.user.name,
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

  // Mock data - replace with real data fetching
  const mockBookings: BookingWithRelations[] = [];

  const filteredBookings = status
    ? mockBookings.filter((booking) => booking.status === status)
    : mockBookings;

  return <DataTable columns={columns} data={filteredBookings} pagination />;
}
