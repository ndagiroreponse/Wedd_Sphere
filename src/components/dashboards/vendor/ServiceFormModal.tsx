"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, FormProvider, Control, FieldValues } from "react-hook-form";
import { z } from "zod";
import { Modal } from "@/components/ui/modal";
import { Service } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { FormSwitch } from "@/components/ui/forms/form-switch";
import { motion } from "framer-motion";
import { Loader2, CheckCircle, XCircle } from "lucide-react";
import { useState, useEffect } from "react";
import { FormInput } from "@/components/ui/forms/form-input";
import { useToast } from "@/components/toast-provider";
import { ConfirmationModal } from "@/components/ui/modals/ConfirmationModal";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { ImageUploader } from "@/components/ui/image-uploader";

const serviceSchema = z
  .object({
    name: z.string().min(1, "Name is required"),
    description: z.string().min(1, "Description is required"),
    minPrice: z.coerce.number().min(0, "Minimum price must be positive"),
    maxPrice: z.coerce.number().min(0, "Maximum price must be positive"),
    duration: z.coerce.number().min(0.5, "Duration must be at least 0.5 hours"),
    minGuests: z.coerce
      .number()
      .min(1, "Minimum guests must be at least 1")
      .nullable()
      .optional(),
    maxGuests: z.coerce
      .number()
      .min(1, "Maximum guests must be at least 1")
      .nullable()
      .optional(),
    isPopular: z.boolean().optional(),
    images: z.array(z.string()).optional(),
  })
  .refine(
    (data) => {
      // Ensure max price >= min price
      return data.maxPrice >= data.minPrice;
    },
    {
      message: "Maximum price must be greater than or equal to minimum price",
      path: ["maxPrice"],
    }
  )
  .refine(
    (data) => {
      // If both guest values exist, ensure max >= min
      if (data.minGuests && data.maxGuests) {
        return data.maxGuests >= data.minGuests;
      }
      return true;
    },
    {
      message: "Maximum guests must be greater than or equal to minimum guests",
      path: ["maxGuests"],
    }
  );

export type ServiceFormData = z.infer<typeof serviceSchema>;

interface ServiceFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  loading?: boolean;
  onSubmit: (serviceData: ServiceFormData) => Promise<void>;
  service?: Service | null;
}

export function ServiceFormModal({
  isOpen,
  onClose,
  loading: externalLoading,
  onSubmit,
  service,
}: ServiceFormModalProps) {
  const [serviceImageUrls, setServiceImageUrls] = useState<string[]>([]);
  const { toast } = useToast();

  const form = useForm<ServiceFormData>({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      name: "",
      description: "",
      minPrice: 0,
      maxPrice: 0,
      duration: 1,
      minGuests: undefined,
      maxGuests: undefined,
      isPopular: false,
      images: [],
    },
  });

  // Initialize form with proper default values
  useEffect(() => {
    if (service) {
      // Initialize images from service if available
      if (
        service.images &&
        Array.isArray(service.images) &&
        service.images.length > 0
      ) {
        setServiceImageUrls(service.images);
      }

      // Reset form with service data
      form.reset({
        name: service.name || "",
        description: service.description || "",
        minPrice: service.minPrice || 0,
        maxPrice: service.maxPrice || 0,
        duration: service.duration || 1,
        minGuests: service.minGuests ?? undefined,
        maxGuests: service.maxGuests ?? undefined,
        isPopular: service.isPopular || false,
        images: service.images || [],
      });
    } else {
      // Reset form for new service
      form.reset({
        name: "",
        description: "",
        minPrice: 0,
        maxPrice: 0,
        duration: 1,
        minGuests: undefined,
        maxGuests: undefined,
        isPopular: false,
        images: [],
      });
      setServiceImageUrls([]);
    }
  }, [service, isOpen, form]);

  const [formStatus, setFormStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [formSubmitSuccess, setFormSubmitSuccess] = useState(false);
  const [pendingData, setPendingData] = useState<ServiceFormData | null>(null);
  const [showConfirmation, setShowConfirmation] = useState(false);

  const handlePreSubmit = (data: ServiceFormData) => {
    // Check if the max price is unusually high (example threshold: $1000)
    if (Number(data.maxPrice) > 1000) {
      setPendingData(data);
      setShowConfirmation(true);
    } else {
      // If price is within normal range, submit directly
      proceedWithSubmit(data);
    }
  };

  const proceedWithSubmit = async (data: ServiceFormData) => {
    setFormStatus("submitting");
    try {
      // Ensure all number values are properly typed
      const formattedData = {
        ...data,
        minPrice: Number(data.minPrice),
        maxPrice: Number(data.maxPrice),
        duration: Number(data.duration),
        minGuests: data.minGuests !== undefined ? Number(data.minGuests) : null,
        maxGuests: data.maxGuests !== undefined ? Number(data.maxGuests) : null,
        images: serviceImageUrls, // Use the maintained state for images
      };

      await onSubmit(formattedData);
      setFormStatus("success");
      setFormSubmitSuccess(true);
      setTimeout(() => {
        onClose();
      }, 1000);
    } catch (error) {
      setFormStatus("error");
      toast({
        message:
          error instanceof Error ? error.message : "Failed to save service",
        type: "error",
      });
    }
  };

  const confirmSubmit = () => {
    if (pendingData) {
      proceedWithSubmit(pendingData);
      setShowConfirmation(false);
    }
  };

  const cancelConfirmation = () => {
    setShowConfirmation(false);
    setPendingData(null);
  };

  return (
    <>
      <Modal
        isOpen={isOpen && !showConfirmation}
        onClose={onClose}
        title={service ? "Edit Service" : "Create Service"}
        size="2xl"
      >
        {formSubmitSuccess ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-10 text-center"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 10 }}
              className="text-green-500 mb-4"
            >
              <CheckCircle size={80} />
            </motion.div>
            <h3 className="text-2xl font-bold mb-2">Success!</h3>
            <p className="text-gray-600 mb-6">
              {service
                ? "Service updated successfully"
                : "Service created successfully"}
            </p>
            <Button
              onClick={onClose}
              className="bg-primary text-white px-8 py-2 rounded-lg"
            >
              Close
            </Button>
          </motion.div>
        ) : (
          <FormProvider {...form}>
            <form
              onSubmit={form.handleSubmit(handlePreSubmit)}
              className="space-y-4"
            >
              <FormInput
                control={form.control as unknown as Control<FieldValues>}
                name="name"
                label="Service Name"
                placeholder="Enter service name"
                required
              />

              <FormInput
                control={form.control as unknown as Control<FieldValues>}
                name="description"
                label="Description"
                placeholder="Enter service description"
                required
                type="textarea"
              />

              <div className="grid grid-cols-2 gap-4">
                <FormInput
                  control={form.control as unknown as Control<FieldValues>}
                  name="minPrice"
                  label="Minimum Price (RWF)"
                  placeholder="Enter minimum price"
                  type="number"
                  required
                  min={0}
                  step={0.01}
                />

                <FormInput
                  control={form.control as unknown as Control<FieldValues>}
                  name="maxPrice"
                  label="Maximum Price (RWF)"
                  placeholder="Enter maximum price"
                  type="number"
                  required
                  min={0}
                  step={0.01}
                />
              </div>

              <FormInput
                control={form.control as unknown as Control<FieldValues>}
                name="duration"
                label="Duration (hours)"
                placeholder="Enter duration"
                type="number"
                required
                min={0.5}
                step={0.5}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormInput
                  control={form.control as unknown as Control<FieldValues>}
                  name="minGuests"
                  label="Minimum Guests"
                  placeholder="Enter minimum guests"
                  type="number"
                  min={1}
                />

                <FormInput
                  control={form.control as unknown as Control<FieldValues>}
                  name="maxGuests"
                  label="Maximum Guests"
                  placeholder="Enter maximum guests"
                  type="number"
                  min={1}
                />
              </div>

              <FormField
                control={form.control}
                name="images"
                render={({ field }) => (
                  <FormItem className="col-span-2">
                    <FormLabel>Images</FormLabel>
                    <FormControl>
                      <ImageUploader
                        value={serviceImageUrls}
                        setMultipleUrls={setServiceImageUrls}
                        onChange={(images) => {
                          field.onChange(images);
                        }}
                        multiple={true}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormSwitch
                control={form.control as unknown as Control<FieldValues>}
                name="isPopular"
                label="Mark as Popular"
                description="This service will be highlighted as popular"
              />

              <div className="flex justify-end space-x-4 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  disabled={formStatus === "submitting"}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={formStatus === "submitting" || externalLoading}
                  className="bg-primary px-8 py-2 rounded-lg shadow shadow-black"
                >
                  {formStatus === "submitting" ? (
                    <span className="flex items-center">
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processing...
                    </span>
                  ) : formStatus === "error" ? (
                    <span className="flex items-center">
                      <XCircle className="mr-2 h-4 w-4" />
                      Try Again
                    </span>
                  ) : service ? (
                    "Update Service"
                  ) : (
                    "Create Service"
                  )}
                </Button>
              </div>
            </form>
          </FormProvider>
        )}
      </Modal>

      {/* Confirmation Modal for high-priced services */}
      <ConfirmationModal
        isOpen={showConfirmation}
        onClose={cancelConfirmation}
        onConfirm={confirmSubmit}
        title="Confirm High Price"
        description={`You've entered a maximum price of $${pendingData?.maxPrice}. Are you sure this is correct?`}
        confirmText="Yes, Continue"
        cancelText="Cancel"
        variant="default"
        loading={formStatus === "submitting"}
      />
    </>
  );
}
