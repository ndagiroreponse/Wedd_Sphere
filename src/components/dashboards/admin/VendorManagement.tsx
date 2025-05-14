"use client";

import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Pencil, Trash2, Plus, Loader2 } from "lucide-react";
import { Vendor } from "@/types/vendor";
import {
  useGetVendorsQuery,
  useAddVendorMutation,
  useUpdateVendorMutation,
  useDeleteVendorMutation,
} from "@/store/api/vendorApi";
import DashboardFormInput from "@/components/ui/forms/DashboardFormInput";
import FormSelect from "@/components/ui/forms/FormSelect";
import { toast } from "sonner";
import { VENDOR_CATEGORIES } from "@/constants/vendor";
import { Button } from "@/components/ui/button";
import DashBoardModal from "@/components/ui/modals/DashBoardModal";
import { DataTable } from "@/components/ui/tables/data-table";

const vendorSchema = z.object({
  businessName: z.string().min(1, "Business name is required"),
  email: z.string().email("Invalid email address"),
  category: z.string().min(1, "Category is required"),
  description: z.string().optional(),
});

type VendorFormData = z.infer<typeof vendorSchema>;

const VendorManagement = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentVendor, setCurrentVendor] = useState<Vendor | null>(null);

  const { data: vendors, isLoading, isError, refetch } = useGetVendorsQuery();

  const [addVendor] = useAddVendorMutation();
  const [updateVendor] = useUpdateVendorMutation();
  const [deleteVendor] = useDeleteVendorMutation();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<VendorFormData>({
    resolver: zodResolver(vendorSchema),
  });

  useEffect(() => {
    if (currentVendor) {
      reset({
        businessName: currentVendor.businessName,
        email: currentVendor.email,
        category: currentVendor.category,
        description: currentVendor.description || "",
      });
    } else {
      reset({
        businessName: "",
        email: "",
        category: "",
        description: "",
      });
    }
  }, [currentVendor, reset]);

  const onSubmit = async (data: VendorFormData) => {
    try {
      if (currentVendor) {
        await updateVendor({
          id: currentVendor.id,
          businessName: data.businessName,
          email: data.email,
          category: data.category as Vendor["category"],
          description: data.description,
        }).unwrap();
        toast.success("Vendor updated successfully");
      } else {
        await addVendor({
          ...data,
          category: data.category as Vendor["category"],
        }).unwrap();
        toast.success("Vendor added successfully");
      }
      refetch();
      setIsModalOpen(false);
      setCurrentVendor(null);
    } catch (error) {
      if (error instanceof Error) {
        toast.error(error.message);
      }
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this vendor?")) {
      try {
        await deleteVendor(id).unwrap();
        toast.success("Vendor deleted successfully");
        refetch();
      } catch (error) {
        if (error instanceof Error) {
          toast.error(error.message);
        }
      }
    }
  };

  return (
    <div className="bg-white shadow rounded-lg p-6 dark:bg-gray-800">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
          Vendor Management
        </h2>
        <Button
          onClick={() => {
            setCurrentVendor(null);
            setIsModalOpen(true);
          }}
        >
          <Plus size={16} className="mr-2" />
          Add Vendor
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
        </div>
      ) : isError ? (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
          Failed to load vendors
        </div>
      ) : (
        <DataTable
          columns={[
            { accessorKey: "0", header: "Business Name" },
            { accessorKey: "1", header: "Email" },
            { accessorKey: "2", header: "Category" },
            { accessorKey: "3", header: "Actions" },
          ]}
          data={
            vendors?.map((vendor) => [
              vendor.businessName,
              vendor.email,
              vendor.category,
              <div key={vendor.id} className="flex space-x-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setCurrentVendor(vendor);
                    setIsModalOpen(true);
                  }}
                >
                  <Pencil size={16} />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDelete(vendor.id)}
                >
                  <Trash2 size={16} />
                </Button>
              </div>,
            ]) || []
          }
        />
      )}

      <DashBoardModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setCurrentVendor(null);
        }}
        title={currentVendor ? "Edit Vendor" : "Add Vendor"}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <DashboardFormInput
            label="Business Name"
            name="businessName"
            register={register}
            error={errors.businessName}
            required
          />
          <DashboardFormInput
            label="Email"
            name="email"
            type="email"
            register={register}
            error={errors.email}
            required
          />
          <FormSelect
            label="Category"
            name="category"
            register={register}
            options={VENDOR_CATEGORIES}
            error={errors.category}
            required
          />
          <DashboardFormInput
            label="Description"
            name="description"
            register={register}
            error={errors.description}
            as="textarea"
            rows={3}
          />
          <div className="flex justify-end space-x-3 mt-6">
            <Button
              variant="outline"
              onClick={() => {
                setIsModalOpen(false);
                setCurrentVendor(null);
              }}
            >
              Cancel
            </Button>
            <Button type="submit">
              {currentVendor ? "Update" : "Add"} Vendor
            </Button>
          </div>
        </form>
      </DashBoardModal>
    </div>
  );
};

export default VendorManagement;
