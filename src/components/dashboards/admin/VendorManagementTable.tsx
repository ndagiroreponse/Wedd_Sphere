"use client";

import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/ui/tables/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Star } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { VendorWithRelations } from "@/types";

export function VendorManagementTable() {
  const columns: ColumnDef<VendorWithRelations>[] = [
    {
      accessorKey: "businessName",
      header: "Business Name",
    },
    {
      accessorKey: "user.email",
      header: "Email",
    },
    {
      accessorKey: "categories",
      header: "Categories",
      cell: ({ row }) => (
        <div className="flex flex-wrap gap-1">
          {row.original.categories.slice(0, 2).map((category) => (
            <Badge key={category} variant="outline">
              {category.replace("_", " ")}
            </Badge>
          ))}
          {row.original.categories.length > 2 && (
            <Badge variant="outline">
              +{row.original.categories.length - 2}
            </Badge>
          )}
        </div>
      ),
    },
    {
      accessorKey: "rating",
      header: "Rating",
      cell: ({ row }) => (
        <div className="flex items-center">
          <Star className="h-4 w-4 text-yellow-500 fill-yellow-500 mr-1" />
          <span>{row.original.rating.toFixed(1)}</span>
          <span className="text-sm text-gray-500 ml-1">
            ({row.original.reviewCount})
          </span>
        </div>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = row.original.status || "ACTIVE";
        return (
          <Badge
            variant={
              status === "ACTIVE"
                ? "default"
                : status === "PENDING"
                ? "secondary"
                : "destructive"
            }
          >
            {status}
          </Badge>
        );
      },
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
            <DropdownMenuItem>View Profile</DropdownMenuItem>
            <DropdownMenuItem>Edit Details</DropdownMenuItem>
            {row.original.status === "PENDING" && (
              <DropdownMenuItem>Approve Vendor</DropdownMenuItem>
            )}
            {row.original.status === "ACTIVE" && (
              <>
                <DropdownMenuItem>Feature Vendor</DropdownMenuItem>
                <DropdownMenuItem className="text-red-600">
                  Suspend
                </DropdownMenuItem>
              </>
            )}
            {row.original.status === "SUSPENDED" && (
              <DropdownMenuItem>Reinstate</DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  // Mock data - replace with real data fetching
  const mockVendors: VendorWithRelations[] = [];

  return <DataTable columns={columns} data={mockVendors} pagination />;
}
