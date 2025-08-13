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
import { useToast } from "@/components/toast-provider";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface CustomerBookingTableProps {
  status?: "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED";
}

export function CustomerBookingTable({ status }: CustomerBookingTableProps) {
  const [bookings, setBookings] = useState<BookingWithRelations[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const url = status
          ? `/api/customer/bookings?status=${status}`
          : "/api/customer/bookings";

        const response = await fetch(url);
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
  }, [status, toast]);

  const handleCancel = async (bookingId: string) => {
    try {
      const response = await fetch(
        `/api/customer/bookings/${bookingId}/cancel`,
        {
          method: "POST",
        }
      );

      if (!response.ok) throw new Error("Failed to cancel booking");

      setBookings((prev) =>
        prev.map((booking) =>
          booking.id === bookingId
            ? { ...booking, status: "CANCELLED" }
            : booking
        )
      );

      toast({
        message: "Booking cancelled successfully",
        type: "success",
      });
    } catch (error) {
      toast({
        message:
          error instanceof Error ? error.message : "Failed to cancel booking",
        type: "error",
      });
    }
  };

  const columns: ColumnDef<BookingWithRelations>[] = [
    {
      accessorKey: "vendor",
      header: "Vendor",
      cell: ({ row }) => row.original.user?.businessName || "Unknown Vendor",
    },
    {
      accessorKey: "service",
      header: "Service",
      cell: ({ row }) => row.original.service?.name || "Unknown Service",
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
            <DropdownMenuItem
              onClick={() =>
                router.push(`/customer/bookings/${row.original.id}`)
              }
            >
              View Details
            </DropdownMenuItem>
            {["PENDING", "CONFIRMED"].includes(row.original.status) && (
              <DropdownMenuItem
                className="text-red-600"
                onClick={() => handleCancel(row.original.id)}
              >
                Cancel Booking
              </DropdownMenuItem>
            )}
            {row.original.status === "COMPLETED" &&
              !row.original.reviews?.length && (
                <DropdownMenuItem
                  onClick={() =>
                    router.push(`/customer/bookings/${row.original.id}/review`)
                  }
                >
                  Leave Review
                </DropdownMenuItem>
              )}
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <DataTable columns={columns} data={bookings} loading={loading} pagination />
  );
}
