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
import { Service } from "@prisma/client";

export function ServiceManagementTable() {
  const columns: ColumnDef<Service>[] = [
    {
      accessorKey: "name",
      header: "Service Name",
    },
    {
      accessorKey: "description",
      header: "Description",
      cell: ({ row }) => (
        <p className="line-clamp-2">{row.original.description}</p>
      ),
    },
    {
      accessorKey: "price",
      header: "Price",
      cell: ({ row }) => `$${row.original.price.toFixed(2)}`,
    },
    {
      accessorKey: "duration",
      header: "Duration",
      cell: ({ row }) => `${row.original.duration} hours`,
    },
    {
      accessorKey: "isPopular",
      header: "Status",
      cell: ({ row }) => (
        <Badge variant={row.original.isPopular ? "secondary" : "outline"}>
          {row.original.isPopular ? "Popular" : "Standard"}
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
            <DropdownMenuItem>Edit Service</DropdownMenuItem>
            <DropdownMenuItem>Toggle Popular</DropdownMenuItem>
            <DropdownMenuItem className="text-red-600">
              Delete Service
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  // Mock data - replace with real data fetching
  const mockServices: Service[] = [];

  return <DataTable columns={columns} data={mockServices} pagination />;
}
