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
import { useToast } from "@/components/toast-provider";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { EditVendorModal } from "@/components/ui/modals/EditVendorModal";
import { Category, Vendor } from "@/types/vendor";
import Image from "next/image";

interface VendorManagementTableProps {
  initialVendors?: Vendor[];
  tab?: string;
}

export function VendorManagementTable({
  initialVendors,
  tab,
}: VendorManagementTableProps) {
  const { toast } = useToast();
  const router = useRouter();
  const [vendors, setVendors] = useState<Vendor[]>(initialVendors || []);
  const [loading, setLoading] = useState(true);

  // Fetch vendors based on tab selection
  useEffect(() => {
    const fetchVendors = async () => {
      try {
        setLoading(true);
        let url = "/api/admin/vendors";
        if (tab && tab !== "all") {
          url += `?status=${tab.toUpperCase()}`;
        }

        const response = await fetch(url);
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
  }, [tab, toast]);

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
      router.push("/admin/vendors");
    } catch (error) {
      if (error instanceof Error) {
        toast({
          message: error.message,
          type: "error",
        });
      }
    }
  };

  const columns: ColumnDef<Vendor>[] = [
    {
      accessorKey: "name",
      header: "Name",
      cell: ({ row }) => (
        <div className="flex items-center space-x-3">
          {row.original.image ? (
            <Image
              src={row.original.image}
              alt={row.original.name || ""}
              className="h-10 w-10 rounded-full"
              width={40}
              height={40}
            />
          ) : (
            <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-600">
              {row.original.name?.[0]?.toUpperCase() || "U"}
            </div>
          )}
          <div>
            <div className="font-semibold">{row.original.name}</div>
            <Badge variant="outline" className="text-xs text-gray-500 py-1">
              {row.original.email}
            </Badge>{" "}
          </div>
        </div>
      ),
    },
    {
      accessorKey: "businessName",
      header: "Business Name",
    },
    {
      accessorKey: "interests",
      header: "Interests",
      cell: ({ row }) => (
        <div className="flex flex-wrap gap-1 max-w-xs">
          {row.original.interests && row.original.interests.length > 0 ? (
            row.original.interests.slice(0, 3).map((interest: string) => (
              <Badge key={interest} variant="secondary" className="text-xs">
                {interest}
              </Badge>
            ))
          ) : (
            <span className="text-gray-400 text-sm">No interests</span>
          )}
          {row.original.interests && row.original.interests.length > 3 && (
            <Badge variant="outline" className="text-xs">
              +{row.original.interests.length - 3} more
            </Badge>
          )}
        </div>
      ),
    },
    {
      accessorKey: "categories",
      header: "Categories",
      cell: ({ row }) => (
        <div className="flex flex-wrap gap-1">
          {row.original.categories?.slice(0, 2).map((category: Category) => (
            <Badge key={category} variant="outline">
              {category.replace("_", " ")}
            </Badge>
          ))}
          {row.original.categories && row.original.categories.length > 2 && (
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
          <span>
            {typeof row.original.rating === "number" &&
              row.original.rating.toFixed(1)}
          </span>{" "}
          <span className="text-sm text-gray-500 ml-1">
            ({row.original.reviewCount})
          </span>
        </div>
      ),
    },

    {
      accessorKey: "phone",
      header: "Phone",
      cell: ({ row }) => (
        <span className="text-gray-600">{row.original.phone || "—"}</span>
      ),
    },
    {
      accessorKey: "createdAt",
      header: "Joined",
      cell: ({ row }) =>
        row.original.createdAt
          ? new Date(row.original.createdAt).toLocaleDateString("en-US", {
              year: "numeric",
              month: "short",
              day: "numeric",
            })
          : "—",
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

  const ActionCell = ({ row }: { row: Row<Vendor> }) => {
    const [editOpen, setEditOpen] = useState(false);

    return (
      <>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="bg-white z-50 shadow shadow-black rounded-lg overflow-hidden"
          >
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
      router.push("/admin/vendors");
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
      router.push("/admin/vendors");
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
      router.push("/admin/vendors");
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
      router.push("/admin/vendors");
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
