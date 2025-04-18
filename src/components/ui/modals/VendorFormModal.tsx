"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, FieldValues, Control } from "react-hook-form";
import { z } from "zod";
import { Vendor } from "@/types/vendor";
import { Form } from "@/components/ui/forms/form";
import { FormInput } from "@/components/ui/forms/form-input";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Category } from "@prisma/client";
import FormSelect from "../forms/FormSelect";
import { Textarea } from "../textarea";

const vendorSchema = z.object({
  businessName: z.string().min(1, "Business name is required"),
  description: z.string().min(1, "Description is required"),
  categories: z.array(z.string()).min(1, "At least one category is required"),
  phone: z.string().min(1, "Phone is required"),
  email: z.string().email("Invalid email format"),
  address: z.string().min(1, "Address is required"),
  city: z.string().min(1, "City is required"),
  state: z.string().min(1, "State is required"),
  zipCode: z.string().min(1, "Zip code is required"),
});

type VendorFormData = z.infer<typeof vendorSchema>;

interface VendorFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: VendorFormData) => void;
  vendor?: Vendor | null;
}

export function VendorFormModal({
  isOpen,
  onClose,
  onSubmit,
  vendor,
}: VendorFormModalProps) {
  const form = useForm<VendorFormData>({
    resolver: zodResolver(vendorSchema),
    defaultValues: {
      businessName: vendor?.businessName || "",
      description: vendor?.description || "",
      categories: vendor?.categories || [],
      phone: vendor?.phone || "",
      email: vendor?.email || "",
      address: vendor?.location?.address ?? "",
      city: vendor?.location?.city ?? "",
      state: vendor?.location?.state ?? "",
      zipCode: vendor?.location?.zipCode ?? "",
    },
  });

  const categoryOptions = Object.values(Category).map((category) => ({
    value: category,
    label: Category[category].replace("_", " "),
  }));

  const handleSubmit = (data: VendorFormData) => {
    onSubmit(data);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={vendor ? "Edit Vendor" : "Create Vendor"}
      size="lg"
    >
      <Form form={form} onSubmit={handleSubmit}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormInput
              control={form.control as unknown as Control<FieldValues>}
              {...form.register("businessName")}
              name="businessName"
              label="Business Name"
              placeholder="Enter business name"
            />

            <FormSelect
              {...form.register("categories")}
              register={form.register}
              name="categories"
              label="Categories"
              options={categoryOptions}
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="description" className="text-sm font-medium">
              Description
            </label>
            <Textarea
              {...form.register("description")}
              id="description"
              name="description"
              placeholder="Enter business description"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormInput
              control={form.control as unknown as Control<FieldValues>}
              {...form.register("phone")}
              name="phone"
              label="Phone"
              placeholder="Enter phone number"
            />

            <FormInput
              control={form.control as unknown as Control<FieldValues>}
              {...form.register("email")}
              name="email"
              label="Email"
              placeholder="Enter email"
              type="email"
            />
          </div>

          <FormInput
            control={form.control as unknown as Control<FieldValues>}
            {...form.register("address")}
            name="address"
            label="Address"
            placeholder="Enter street address"
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FormInput
              control={form.control as unknown as Control<FieldValues>}
              {...form.register("city")}
              name="city"
              label="City"
              placeholder="Enter city"
            />

            <FormInput
              control={form.control as unknown as Control<FieldValues>}
              {...form.register("state")}
              name="state"
              label="State"
              placeholder="Enter state"
            />

            <FormInput
              control={form.control as unknown as Control<FieldValues>}
              {...form.register("zipCode")}
              name="zipCode"
              label="Zip Code"
              placeholder="Enter zip code"
            />
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">{vendor ? "Update" : "Create"}</Button>
          </div>
        </form>
      </Form>
    </Modal>
  );
}
