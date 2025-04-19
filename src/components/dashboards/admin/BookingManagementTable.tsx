"use client";

import { ColumnDef } from "@tanstack/react-table";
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
import { DataTable } from "@/components/ui/tables/data-table";
import { useEffect, useState } from "react";
import { useToast } from "@/components/toast-provider";

export function BookingManagementTable() {
  const [bookings, setBookings] = useState<BookingWithRelations[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/admin/bookings");

        if (!response.ok) throw new Error("Failed to fetch bookings");
        const data = await response.json();
        setBookings(data.data);
      } catch (error) {
        if (error instanceof Error) {
          toast({
            message: error.message,
            type: "error",
          });
        }
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, [toast]);

  const columns: ColumnDef<BookingWithRelations>[] = [
    {
      accessorKey: "id",
      header: "Booking ID",
      cell: ({ row }) => (
        <span className="font-mono">{row.original.id.slice(-8)}</span>
      ),
    },
    {
      accessorKey: "customer",
      header: "Customer",
      cell: ({ row }) => row.original.customer.user.name,
    },
    {
      accessorKey: "vendor",
      header: "Vendor",
      cell: ({ row }) => row.original.vendor.businessName,
    },
    {
      accessorKey: "service",
      header: "Service",
      cell: ({ row }) => row.original.service.name,
    },
    {
      accessorKey: "date",
      header: "Date",
      cell: ({ row }) => new Date(row.original.date).toLocaleDateString(),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <Badge
          variant={
            row.original.status === "CONFIRMED"
              ? "default"
              : row.original.status === "PENDING"
              ? "secondary"
              : "destructive"
          }
        >
          {row.original.status}
        </Badge>
      ),
    },
    {
      id: "actions",
      cell: () => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>View Details</DropdownMenuItem>
            <DropdownMenuItem>Edit Booking</DropdownMenuItem>
            <DropdownMenuItem>Cancel Booking</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <DataTable columns={columns} data={bookings} loading={loading} pagination />
  );
}

//
