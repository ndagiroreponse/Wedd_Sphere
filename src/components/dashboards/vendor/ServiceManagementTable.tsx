"use client";

import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/ui/tables/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Pencil, Trash2, Star } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Service } from "@prisma/client";
import { useToast } from "@/components/toast-provider";
import { useEffect, useState, useMemo, useCallback } from "react";
import { ServiceFormData, ServiceFormModal } from "./ServiceFormModal";
import { ServiceImageCarousel } from "./ServiceImageCarousel";
import { ServiceSearchFilter, ServiceFilter } from "./ServiceSearchFilter";

interface ServiceWithImages extends Service {
  images: string[];
}

export function ServiceManagementTable() {
  const [selectedService, setSelectedService] =
    useState<ServiceWithImages | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteLoading, setIsDeleteLoading] = useState(false);
  const { toast } = useToast();
  const [services, setServices] = useState<ServiceWithImages[]>([]);
  const [filteredServices, setFilteredServices] = useState<ServiceWithImages[]>(
    []
  );
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState<ServiceFilter>({
    search: "",
    status: "all",
    priceRange: [0, 100000], // Default high value
    durationRange: [0, 1000], // Default high value
  });

  // Calculate max values for filters
  const maxPrice = useMemo(() => {
    return Math.max(...services.map((service) => Number(service.maxPrice)), 1000);
  }, [services]);

  const maxDuration = useMemo(() => {
    return Math.max(...services.map((service) => Number(service.duration)), 24);
  }, [services]);

  const handleDelete = async (serviceId: string) => {
    setIsDeleteLoading(true);
    try {
      const response = await fetch(`/api/vendor/services/${serviceId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to delete service");
      }

      toast({ message: "Service deleted successfully!", type: "success" });
      fetchServices();
    } catch (error) {
      toast({
        message:
          error instanceof Error ? error.message : "Failed to delete service",
        type: "error",
      });
    } finally {
      setIsDeleteLoading(false);
    }
  };

  const handleTogglePopular = async (service: Service) => {
    try {
      const response = await fetch(`/api/vendor/services/${service.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...service,
          isPopular: !service.isPopular,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to update service");
      }

      toast({
        message: `Service marked as ${
          !service.isPopular ? "popular" : "standard"
        }`,
        type: "success",
      });
      fetchServices();
    } catch (error) {
      toast({
        message:
          error instanceof Error ? error.message : "Failed to update service",
        type: "error",
      });
    }
  };

  const columns: ColumnDef<ServiceWithImages>[] = [
    {
      id: "image",
      header: "Image",
      cell: ({ row }) => (
        <ServiceImageCarousel
          images={row.original.images}
          duration={3} // Auto-scroll every 3 seconds
        />
      ),
    },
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
      accessorKey: "priceRange",
      header: "Price Range",
      cell: ({ row }) => `${Number(row.original.minPrice).toLocaleString()} - ${Number(row.original.maxPrice).toLocaleString()} RWF`,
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
            <DropdownMenuItem
              onClick={() => {
                setSelectedService(row.original);
                setIsEditModalOpen(true);
              }}
            >
              <Pencil className="mr-2 h-4 w-4" />
              Edit Service
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleTogglePopular(row.original)}>
              <Star className="mr-2 h-4 w-4" />
              Toggle Popular
            </DropdownMenuItem>
            <DropdownMenuItem
              className="text-red-600"
              onClick={() => handleDelete(row.original.id)}
              disabled={isDeleteLoading}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete Service
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  const fetchServices = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await fetch("/api/vendor/services");
      if (!response.ok) {
        throw new Error("Failed to fetch services");
      }
      const data = await response.json();
      setServices(data.data);
      setFilteredServices(data.data);

      // Update filter ranges based on actual data
      setFilters((prev) => ({
        ...prev,
        priceRange: [
          prev.priceRange[0],
          Math.max(...data.data.map((s: Service) => Number(s.maxPrice)), 1000),
        ],
        durationRange: [
          prev.durationRange[0],
          Math.max(...data.data.map((s: Service) => Number(s.duration)), 24),
        ],
      }));
    } catch (error) {
      console.error("Error fetching services:", error);
      if (error instanceof Error) {
        toast({
          message: error.message,
          type: "error",
        });
      }
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  const handleUpdateService = async (serviceData: ServiceFormData) => {
    if (!selectedService) return;

    try {
      const response = await fetch(
        `/api/vendor/services/${selectedService.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(serviceData),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to update service");
      }

      toast({ message: "Service updated successfully!", type: "success" });
      fetchServices();
      setIsEditModalOpen(false);
    } catch (error) {
      toast({
        message:
          error instanceof Error ? error.message : "Failed to update service",
        type: "error",
      });
    }
  };

  useEffect(() => {
    const filtered = services.filter((service) => {
      // Text search
      const matchesSearch =
        filters.search === "" ||
        service.name.toLowerCase().includes(filters.search.toLowerCase()) ||
        service.description
          .toLowerCase()
          .includes(filters.search.toLowerCase());

      // Status filter
      const matchesStatus =
        filters.status === "all" ||
        (filters.status === "popular" && service.isPopular) ||
        (filters.status === "standard" && !service.isPopular);

      // Price range
      const minPrice = Number(service.minPrice);
      const maxPrice = Number(service.maxPrice);
      const matchesPrice =
        (minPrice >= filters.priceRange[0] && minPrice <= filters.priceRange[1]) ||
        (maxPrice >= filters.priceRange[0] && maxPrice <= filters.priceRange[1]) ||
        (minPrice <= filters.priceRange[0] && maxPrice >= filters.priceRange[1]);

      // Duration range
      const duration = Number(service.duration);
      const matchesDuration =
        duration >= filters.durationRange[0] &&
        duration <= filters.durationRange[1];

      return matchesSearch && matchesStatus && matchesPrice && matchesDuration;
    });

    setFilteredServices(filtered);
  }, [filters, services]);

  const handleFilterChange = (newFilters: ServiceFilter) => {
    setFilters(newFilters);
  };

  return (
    <>
      <ServiceSearchFilter
        onFilterChange={handleFilterChange}
        maxPrice={maxPrice}
        maxDuration={maxDuration}
      />

      <DataTable
        columns={columns}
        data={filteredServices}
        pagination
        loading={isLoading}
      />

      <ServiceFormModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSubmit={handleUpdateService}
        service={selectedService}
      />
    </>
  );
}
