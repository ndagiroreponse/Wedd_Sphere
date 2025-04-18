"use client";

import { ColumnDef, Row } from "@tanstack/react-table";
import { DataTable } from "@/components/ui/tables/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Check,
  MoreHorizontal,
  Pause,
  Pencil,
  Play,
  Star,
  Trash2,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { VendorWithRelations } from "@/types";
import { useToast } from "@/components/toast-provider";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { EditVendorModal } from "@/components/ui/modals/EditVendorModal";

export function VendorManagementTable() {
  const { toast } = useToast();
  const router = useRouter();
  const [vendors, setVendors] = useState<VendorWithRelations[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch vendors on component mount
  useEffect(() => {
    const fetchVendors = async () => {
      try {
        const response = await fetch("/api/vendors");
        if (!response.ok) throw new Error("Failed to fetch vendors");
        const data = await response.json();
        setVendors(data.data);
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
    fetchVendors();
  }, [toast]);

  const handleDelete = async (vendorId: string) => {
    try {
      const response = await fetch(`/api/vendors/${vendorId}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete vendor");

      toast({
        message: "Success",
        type: "success",
      });
      router.refresh();
    } catch (error) {
      if (error instanceof Error) {
        toast({
          message: error.message,
          type: "error",
        });
      }
    }
  };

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
          <Star
            className="h-4 w-4 text-yellow-500 fill-yellow-500 mr-1"
            width={16}
            height={16}
          />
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
      cell: ({ row }) => <ActionCell row={row} />,
    },
  ];

  const ActionCell = ({ row }: { row: Row<VendorWithRelations> }) => {
    const [editOpen, setEditOpen] = useState(false);

    return (
      <>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setEditOpen(true)}>
              <Pencil className="mr-2 h-4 w-4" />
              Edit
            </DropdownMenuItem>
            {row.original.status === "PENDING" && (
              <DropdownMenuItem onClick={() => handleApprove(row.original.id)}>
                <Check className="mr-2 h-4 w-4" width={16} height={16} />
                Approve
              </DropdownMenuItem>
            )}
            {row.original.status === "ACTIVE" && (
              <>
                <DropdownMenuItem
                  onClick={() => handleFeature(row.original.id)}
                >
                  <Star className="mr-2 h-4 w-4" />
                  Feature
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="text-red-600"
                  onClick={() => handleSuspend(row.original.id)}
                >
                  <Pause className="mr-2 h-4 w-4" width={16} height={16} />
                  Suspend
                </DropdownMenuItem>
              </>
            )}
            {row.original.status === "SUSPENDED" && (
              <DropdownMenuItem
                onClick={() => handleReinstate(row.original.id)}
              >
                <Play className="mr-2 h-4 w-4" width={16} height={16} />
                Reinstate
              </DropdownMenuItem>
            )}
            <DropdownMenuItem
              className="text-red-600"
              onClick={() => handleDelete(row.original.id)}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <EditVendorModal
          vendor={row.original}
          open={editOpen}
          onOpenChange={setEditOpen}
          onSuccess={() => router.refresh()}
        />
      </>
    );
  };

  const handleApprove = async (vendorId: string) => {
    try {
      const response = await fetch(`/api/vendors/${vendorId}/approve`, {
        method: "PATCH",
      });

      if (!response.ok) throw new Error("Failed to approve vendor");

      toast({
        message: "Success",
        type: "success",
      });
      router.refresh();
    } catch (error) {
      if (error instanceof Error) {
        toast({
          message: error.message,
          type: "error",
        });
      }
    }
  };

  const handleFeature = async (vendorId: string) => {
    try {
      const response = await fetch(`/api/vendors/${vendorId}/feature`, {
        method: "PATCH",
      });

      if (!response.ok) throw new Error("Failed to feature vendor");

      toast({
        message: "Success",
        type: "success",
      });
      router.refresh();
    } catch (error) {
      if (error instanceof Error) {
        toast({
          message: error.message,
          type: "error",
        });
      }
    }
  };

  const handleSuspend = async (vendorId: string) => {
    try {
      const response = await fetch(`/api/vendors/${vendorId}/suspend`, {
        method: "PATCH",
      });

      if (!response.ok) throw new Error("Failed to suspend vendor");

      toast({
        message: "Success",
        type: "success",
      });
      router.refresh();
    } catch (error) {
      if (error instanceof Error) {
        toast({
          message: error.message,
          type: "error",
        });
      }
    }
  };

  const handleReinstate = async (vendorId: string) => {
    try {
      const response = await fetch(`/api/vendors/${vendorId}/reinstate`, {
        method: "PATCH",
      });

      if (!response.ok) throw new Error("Failed to reinstate vendor");

      toast({
        message: "Success",
        type: "success",
      });
      router.refresh();
    } catch (error) {
      if (error instanceof Error) {
        toast({
          message: error.message,
          type: "error",
        });
      }
    }
  };

  return <DataTable columns={columns} data={vendors} loading={loading} />;
}
