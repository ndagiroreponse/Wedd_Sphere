"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import {
  ServiceFormData,
  ServiceFormModal,
} from "@/components/dashboards/vendor/ServiceFormModal";
import { useToast } from "@/components/toast-provider";

export function AddServiceButton() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleCreateService = async (serviceData: ServiceFormData) => {
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/vendor/services", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(serviceData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to create service");
      }

      toast({ message: "Service created successfully!", type: "success" });
      window.location.reload();
    } catch (error) {
      toast({
        message:
          error instanceof Error ? error.message : "Failed to create service",
        type: "error",
      });
    } finally {
      setIsSubmitting(false);
      setIsModalOpen(false);
    }
  };

  return (
    <>
      <Button
        onClick={() => setIsModalOpen(true)}
        className="shadow shadow-black"
      >
        <Plus className="mr-2 h-4 w-4" />
        Add Service
      </Button>

      <ServiceFormModal
        isOpen={isModalOpen}
        loading={isSubmitting}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateService}
      />
    </>
  );
}
