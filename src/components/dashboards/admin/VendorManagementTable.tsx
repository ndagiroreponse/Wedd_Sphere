"use client";

import { useToast } from "@/components/toast-provider";
import { useEffect, useState, useCallback } from "react";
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
  Plus,
  X,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EditVendorModal } from "@/components/ui/modals/EditVendorModal";
import { Category, Vendor, Service } from "@/types/vendor";
import Image from "next/image";
import {
  ServiceFormData,
  ServiceFormModal,
} from "@/components/dashboards/vendor/ServiceFormModal";
import { SearchInput } from "@/components/ui/search-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface VendorManagementTableProps {
  initialVendors?: Vendor[];
  tab?: string;
}

// Animated Services Display Component
const ServicesDisplay = ({ services }: { services: Service[] }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const displayServices = services?.slice(0, 5) || [];

  useEffect(() => {
    if (displayServices.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % displayServices.length);
    }, 2500);

    return () => clearInterval(interval);
  }, [displayServices.length]);

  if (!displayServices.length) {
    return <span className="text-gray-400 text-sm">No services</span>;
  }

  return (
    <div className="relative min-w-[200px]">
      <div className="relative h-16 overflow-hidden">
        {displayServices.map((service, index) => (
          <div
            key={service.id}
            className={`absolute inset-0 transition-all duration-500 ${
              index === currentIndex
                ? "opacity-100 translate-y-0"
                : "opacity-0 translate-y-4"
            }`}
          >
            <div className="text-sm font-medium text-gray-900">
              {service.name}
            </div>
            <div className="text-xs text-gray-500 mt-1">
              {service.minPrice.toLocaleString()} RWF
              {service.maxPrice && service.maxPrice !== service.minPrice
                ? ` - ${service.maxPrice.toLocaleString()} RWF`
                : ""}
            </div>
          </div>
        ))}
      </div>

      {displayServices.length > 1 && (
        <div className="flex gap-1 mt-2">
          {displayServices.map((_, index) => (
            <div
              key={index}
              className={`h-1 rounded-full transition-all ${
                index === currentIndex ? "w-6 bg-rose-600" : "w-1 bg-gray-300"
              }`}
            />
          ))}
        </div>
      )}

      {displayServices.length > 1 && (
        <div className="text-xs text-gray-400 mt-1">
          {currentIndex + 1} of {displayServices.length}
        </div>
      )}
    </div>
  );
};

export function VendorManagementTable({
  initialVendors,
  tab,
}: VendorManagementTableProps) {
  const { toast } = useToast();
  const [vendors, setVendors] = useState<Vendor[]>(initialVendors || []);
  const [filteredVendors, setFilteredVendors] = useState<Vendor[]>(
    initialVendors || [],
  );
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");

  // Fetch vendors based on tab selection
  const fetchVendors = useCallback(async () => {
    try {
      setLoading(true);
      let url = "/api/admin/vendors?limit=1000"; // Get all vendors
      if (tab && tab !== "all") {
        url += `&status=${tab.toUpperCase()}`;
      }

      const response = await fetch(url);
      console.log("Received server response:--", response);

      if (!response.ok) throw new Error("Failed to fetch vendors");

      const data = await response.json();
      setVendors(data.data);
      setFilteredVendors(data.data);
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
  }, [tab, toast]);

  useEffect(() => {
    fetchVendors();
  }, [fetchVendors]);

  // Apply filters whenever search term or category filter changes
  useEffect(() => {
    let filtered = [...vendors];

    // Apply category filter
    if (categoryFilter !== "ALL") {
      filtered = filtered.filter((vendor) =>
        vendor.categories?.includes(categoryFilter as Category),
      );
    }

    // Apply search term
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (vendor) =>
          vendor.name?.toLowerCase().includes(search) ||
          vendor.email?.toLowerCase().includes(search) ||
          vendor.businessName?.toLowerCase().includes(search) ||
          vendor.phone?.toLowerCase().includes(search) ||
          vendor.services?.some((service) =>
            service.name.toLowerCase().includes(search),
          ),
      );
    }

    setFilteredVendors(filtered);
  }, [vendors, searchTerm, categoryFilter]);

  const handleDelete = async (vendorId: string) => {
    try {
      const response = await fetch(`/api/vendors/${vendorId}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete vendor");

      toast({
        message: "Vendor deleted successfully",
        type: "success",
      });

      // Update state instead of router.push
      fetchVendors();
    } catch (error) {
      if (error instanceof Error) {
        toast({
          message: error.message,
          type: "error",
        });
      }
    }
  };

  const handleApprove = async (vendorId: string) => {
    try {
      const response = await fetch(`/api/vendors/${vendorId}/approve`, {
        method: "PATCH",
      });

      if (!response.ok) throw new Error("Failed to approve vendor");

      toast({
        message: "Vendor approved successfully",
        type: "success",
      });

      // Update state instead of router.push
      fetchVendors();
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
        message: "Vendor featured successfully",
        type: "success",
      });

      // Update state instead of router.push
      fetchVendors();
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
        message: "Vendor suspended successfully",
        type: "success",
      });

      // Update state instead of router.push
      fetchVendors();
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
        message: "Vendor reinstated successfully",
        type: "success",
      });

      // Update state instead of router.push
      fetchVendors();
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
        <div className="flex items-center gap-3">
          {row.original.image ? (
            <Image
              src={row.original.image}
              alt={row.original.name || "User"}
              width={40}
              height={40}
              className="rounded-full object-cover"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-rose-400 to-rose-600 flex items-center justify-center text-white font-semibold">
              {row.original.name?.[0]?.toUpperCase() || "U"}
            </div>
          )}
          <div>
            <div className="font-medium text-gray-900">{row.original.name}</div>
            <div className="text-sm text-gray-500">{row.original.email}</div>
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
        <div className="flex flex-wrap gap-1">
          {row.original.interests && row.original.interests.length > 0 ? (
            row.original.interests.slice(0, 3).map((interest: string) => (
              <Badge key={interest} variant="outline" className="text-xs">
                {interest}
              </Badge>
            ))
          ) : (
            <span className="text-gray-400 text-sm">No interests</span>
          )}
          {row.original.interests && row.original.interests.length > 3 && (
            <Badge variant="secondary" className="text-xs">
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
            <Badge key={category} variant="secondary" className="text-xs">
              {category.replace("_", " ")}
            </Badge>
          ))}
          {row.original.categories && row.original.categories.length > 2 && (
            <Badge variant="outline" className="text-xs">
              +{row.original.categories.length - 2}
            </Badge>
          )}
        </div>
      ),
    },
    {
      accessorKey: "services",
      header: "Services",
      cell: ({ row }) => (
        <ServicesDisplay services={row.original.services || []} />
      ),
    },
    {
      accessorKey: "priceRange",
      header: "Price Range",
      cell: ({ row }) => {
        const services = row.original.services || [];

        if (services.length > 0) {
          const minPrice = Math.min(
            ...services.map((s: Service) => s.minPrice),
          );
          const maxPrice = Math.max(
            ...services.map((s: Service) => s.maxPrice || s.minPrice),
          );

          if (minPrice === maxPrice) {
            return (
              <span className="text-sm text-gray-700">
                From {minPrice.toLocaleString()} RWF
              </span>
            );
          }

          return (
            <span className="text-sm text-gray-700">
              {minPrice.toLocaleString()} - {maxPrice.toLocaleString()} RWF
            </span>
          );
        }

        const minPrice = row.original.minPrice;
        const maxPrice = row.original.maxPrice;

        if (minPrice && maxPrice) {
          return (
            <span className="text-sm text-gray-700">
              From {minPrice.toLocaleString()} - {maxPrice.toLocaleString()} RWF
            </span>
          );
        } else if (minPrice) {
          return (
            <span className="text-sm text-gray-700">
              From {minPrice.toLocaleString()} RWF
            </span>
          );
        }

        return <span className="text-gray-400 text-sm">Not set</span>;
      },
    },
    {
      accessorKey: "rating",
      header: "Rating",
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
          <span className="text-sm font-medium">
            {typeof row.original.rating === "number" &&
              row.original.rating.toFixed(1)}{" "}
          </span>
          <span className="text-xs text-gray-500">
            ({row.original.reviewCount})
          </span>
        </div>
      ),
    },
    {
      accessorKey: "phone",
      header: "Phone",
      cell: ({ row }) => (
        <span className="text-sm text-gray-700">
          {row.original.phone || "—"}
        </span>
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
      cell: ({ row }) => <ActionCell row={row} onUpdate={fetchVendors} />,
    },
  ];

  const ActionCell = ({
    row,
    onUpdate,
  }: {
    row: Row<Vendor>;
    onUpdate: () => void;
  }) => {
    const [editOpen, setEditOpen] = useState(false);
    const [serviceModalOpen, setServiceModalOpen] = useState(false);

    const handleCreateService = async (serviceData: ServiceFormData) => {
      try {
        const response = await fetch(
          `/api/vendor/services/${row.original.id}`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(serviceData),
          },
        );

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || "Failed to create service");
        }

        toast({
          message: "Service created successfully!",
          type: "success",
        });
        setServiceModalOpen(false);

        // Refresh data without full page reload
        onUpdate();
      } catch (error) {
        toast({
          message:
            error instanceof Error ? error.message : "Failed to create service",
          type: "error",
        });
      }
    };

    return (
      <>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="bg-white shadow-lg">
            <DropdownMenuItem onClick={() => setEditOpen(true)}>
              <Pencil className="w-4 h-4 mr-2" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setServiceModalOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Service
            </DropdownMenuItem>

            {row.original.status === "PENDING" && (
              <DropdownMenuItem onClick={() => handleApprove(row.original.id)}>
                <Check className="w-4 h-4 mr-2" />
                Approve
              </DropdownMenuItem>
            )}

            {row.original.status === "ACTIVE" && (
              <>
                <DropdownMenuItem
                  onClick={() => handleFeature(row.original.id)}
                >
                  <Star className="w-4 h-4 mr-2" />
                  Feature
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => handleSuspend(row.original.id)}
                >
                  <Pause className="w-4 h-4 mr-2" />
                  Suspend
                </DropdownMenuItem>
              </>
            )}

            {row.original.status === "SUSPENDED" && (
              <DropdownMenuItem
                onClick={() => handleReinstate(row.original.id)}
              >
                <Play className="w-4 h-4 mr-2" />
                Reinstate
              </DropdownMenuItem>
            )}

            <DropdownMenuItem
              onClick={() => handleDelete(row.original.id)}
              className="text-red-600"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <EditVendorModal
          vendor={row.original}
          open={editOpen}
          onOpenChange={setEditOpen}
          onSuccess={onUpdate}
        />

        <ServiceFormModal
          isOpen={serviceModalOpen}
          onClose={() => setServiceModalOpen(false)}
          onSubmit={handleCreateService}
        />
      </>
    );
  };

  const clearFilters = () => {
    setSearchTerm("");
    setCategoryFilter("ALL");
  };

  // Get unique categories from vendors
  const uniqueCategories = Array.from(
    new Set(vendors.flatMap((v) => v.categories || [])),
  );

  return (
    <div className="space-y-4">
      {/* Filter controls */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <SearchInput
            placeholder="Search vendors by name, email, business, or services..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="h-12"
          />
        </div>
        <div className="w-full sm:w-[200px]">
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="h-12">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Categories</SelectItem>
              {uniqueCategories.map((category) => (
                <SelectItem key={category} value={category}>
                  {category.replace("_", " ")}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {(searchTerm || categoryFilter !== "ALL") && (
          <Button
            variant="outline"
            onClick={clearFilters}
            className="h-12 whitespace-nowrap"
          >
            <X className="w-4 h-4 mr-2" />
            Clear Filters
          </Button>
        )}
      </div>

      {/* Results info */}
      <div className="flex items-center justify-between">
        {filteredVendors.length === 0 && !loading && (
          <div className="text-center py-12 w-full">
            <p className="text-gray-500 text-lg">No vendors found</p>
            <p className="text-gray-400 text-sm mt-2">
              Try changing your search criteria
            </p>
          </div>
        )}

        {filteredVendors.length > 0 && (
          <div className="text-sm text-gray-600">
            Showing {filteredVendors.length}{" "}
            {filteredVendors.length === 1 ? "vendor" : "vendors"}
            {(searchTerm || categoryFilter !== "ALL") &&
              " with applied filters"}
          </div>
        )}
      </div>

      {/* Data table */}
      <DataTable columns={columns} data={filteredVendors} />
    </div>
  );
}
