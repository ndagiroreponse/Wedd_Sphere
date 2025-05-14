"use client";

import { Control, FieldValues, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { FormInput } from "@/components/ui/forms/form-input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";

const formSchema = z.object({
  name: z.string().min(1, "Service name is required"),
  description: z.string().min(1, "Description is required"),
  price: z.number().min(0, "Price must be positive"),
  duration: z.number().min(1, "Duration must be at least 1 hour"),
  minGuests: z.number().optional(),
  maxGuests: z.number().optional(),
  isPopular: z.boolean().default(false),
});

export function CreateServiceForm() {
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      description: "",
      price: 0,
      duration: 1,
      minGuests: undefined,
      maxGuests: undefined,
      isPopular: false,
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    const response = fetch("/api/services", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(values),
    });

    if (!response) {
      throw new Error("Failed to create service");
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <FormInput
        control={form.control as unknown as Control<FieldValues>}
        {...form.register("name")}
        name="name"
        label="Service Name"
        placeholder="Enter service name"
      />

      <div>
        <label className="block text-sm font-medium mb-1">Description</label>
        <Textarea
          {...form.register("description")}
          placeholder="Describe your service in detail"
          className="min-h-[100px]"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <FormInput
          control={form.control as unknown as Control<FieldValues>}
          {...form.register("price")}
          name="price"
          label="Price ($)"
          type="number"
          placeholder="0.00"
        />

        <FormInput
          control={form.control as unknown as Control<FieldValues>}
          {...form.register("duration")}
          name="duration"
          label="Duration (hours)"
          type="number"
          placeholder="1"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <FormInput
          control={form.control as unknown as Control<FieldValues>}
          {...form.register("minGuests")}
          name="minGuests"
          label="Min Guests (Optional)"
          type="number"
          placeholder="No minimum"
        />

        <FormInput
          control={form.control as unknown as Control<FieldValues>}
          {...form.register("maxGuests")}
          name="maxGuests"
          label="Max Guests (Optional)"
          type="number"
          placeholder="No maximum"
        />
      </div>

      <div className="flex items-center space-x-2">
        <Switch
          id="isPopular"
          checked={form.watch("isPopular")}
          onCheckedChange={(checked) => form.setValue("isPopular", checked)}
        />
        <label htmlFor="isPopular" className="text-sm font-medium">
          Mark as popular service
        </label>
      </div>

      <Button type="submit" className="w-full">
        Create Service
      </Button>
    </form>
  );
}
