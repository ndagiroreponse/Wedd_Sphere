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
import { DataTable } from "@/components/ui/tables/data-table";
import { useEffect, useState } from "react";
import { useToast } from "@/components/toast-provider";
import { AnimatedBadges } from "@/components/ui/AnimatedBadges";
import { Vendor } from "@/types/vendor";

// Updated interface to match the actual server data structure
interface BookingData {
  id: string;
  vendorId: string;
  customerId: string;
  date: string;
  startTime: string;
  endTime: string;
  guests: number;
  status: string;
  amount: number;
  notes: string;
  reviewed: boolean;
  isPaid: boolean;
  createdAt: string;
  updatedAt: string;
  weddingId: string | null;
  customer: {
    id: string;
    name: string;
    email: string;
    phone: string;
    role: string;
    businessName: string | null;
    // ... other customer properties
  };
  services: Array<{
    id: string;
    bookingId: string;
    serviceId: string;
    quantity: number;
    priceAtBooking: number;
    service: {
      id: string;
      name: string;
      description: string;
      price: number;
      category: string;
      vendor: Vendor;
      duration: number;
      minGuests?: number;
      maxGuests?: number;
    };
  }>;
}

export function BookingManagementTable() {
  const [bookings, setBookings] = useState<BookingData[]>([]);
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

  const columns: ColumnDef<BookingData>[] = [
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
      cell: ({ row }) => (
        <div>
          <div className="font-medium text-[#EED7C4]">
            {row.original.customer.name}
          </div>
          <div className="text-sm text-green-700">
            {row.original.customer.email}
          </div>
        </div>
      ),
    },
    {
      accessorKey: "vendor",
      header: "Vendor",
      cell: ({ row }) => {
        const vendor = row.original.services[0]?.service?.vendor;
        return vendor ? (
          <div>
            <div className="font-medium  text-blue-700">
              {vendor.businessName || vendor.name}
            </div>
            <div className="text-sm text-yellow-700">{vendor.email}</div>
          </div>
        ) : (
          <span className="text-gray-400">N/A</span>
        );
      },
    },
    {
      accessorKey: "services",
      header: "Services",
      cell: ({ row }) => {
        const services = row.original.services;
        if (!services || services.length === 0) {
          return <span className="text-gray-400">No services</span>;
        }

        if (services.length === 1) {
          return (
            <div>
              <div className="font-medium">{services[0].service.name}</div>
              <div className="text-sm text-gray-500">
                Qty: {services[0].quantity} - ${services[0].priceAtBooking}
              </div>
            </div>
          );
        }

        return (
          <div>
            <div className="font-medium  text-[#EED7C4]">
              {services.length} Services
            </div>
            <div className="text-sm">
              <AnimatedBadges
                items={services.map((s) => s.service.name)}
                maxItems={2}
              />
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "date",
      header: "Date & Time",
      cell: ({ row }) => (
        <div>
          <div className="font-medium text-green-700">
            {new Date(row.original.date).toLocaleDateString()}
          </div>
          <AnimatedBadges
            items={[`${row.original.startTime} - ${row.original.endTime}`]}
          />
          <div className="text-sm text-[#EED7C4]">
            Max Duration:{" "}
            {row.original.services.reduce(
              (max, s) => Math.max(max, s.service.duration),
              0
            ) > 1
              ? `${row.original.services.reduce(
                  (max, s) => Math.max(max, s.service.duration),
                  0
                )} hours`
              : `${row.original.services.reduce(
                  (max, s) => Math.max(max, s.service.duration),
                  0
                )} hour`}
          </div>
        </div>
      ),
    },
    {
      accessorKey: "amount",
      header: "Amount",
      cell: ({ row }) => (
        <div>
          <div className="font-medium  text-[#EED7C4]">
            RWF{row.original.amount}
          </div>
          <div
            className={row.original.isPaid ? "text-blue-700" : "text-gray-700"}
          >
            {row.original.isPaid ? "Paid" : "Unpaid"}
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
            row.original.status === "CONFIRMED" ||
            row.original.status === "PAID"
              ? "default"
              : row.original.status === "PENDING"
              ? "secondary"
              : "destructive"
          }
          className={
            row.original.status === "CONFIRMED" ||
            row.original.status === "PAID"
              ? "text-green-700"
              : row.original.status === "PENDING"
              ? "text-yellow-700"
              : "text-red-700"
          }
        >
          {row.original.status}
        </Badge>
      ),
    },
    {
      accessorKey: "guests",
      header: "Guests",
      cell: ({ row }) => {
        const services = row.original.services;
        if (!services || services.length === 0) {
          return <span className="text-gray-400">N/A</span>;
        }

        return (
          <div>
            <div className="text-sm text-gray-500">
              <AnimatedBadges
                items={services.map((s) => {
                  const minGuests = s.service.minGuests || "N/A";
                  const maxGuests = s.service.maxGuests || "N/A";
                  return `${minGuests} - ${maxGuests}`;
                })}
                maxItems={2}
              />
            </div>
          </div>
        );
      },
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="bg-white shadow shadow-black"
          >
            <DropdownMenuItem>Edit Booking</DropdownMenuItem>
            <DropdownMenuItem>
              {row.original.status === "CONFIRMED" ? "Cancel" : "Confirm"}{" "}
              Booking
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Booking Management</h2>
        <div className="text-sm text-gray-500">
          Total Bookings: {bookings.length}
        </div>
      </div>
      <DataTable
        columns={columns}
        data={bookings}
        loading={loading}
        pagination
      />
    </div>
  );
}
