"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { UserPlus } from "lucide-react";
import { UserFormModal } from "@/components/ui/modals/UserFormModal";
import { useToast } from "@/components/toast-provider";
import { User } from "@/types/user";

export function AddUserButton() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleCreateUser = async (userData: User) => {
    setIsSubmitting(true);
    try {
      const formData = new FormData();

      // Append all fields
      Object.entries(userData).forEach(([key, value]) => {
        if (key === "interests") {
          formData.append(key, JSON.stringify(value));
        } else if (value) {
          formData.append(key, value as string);
        }
      });

      const response = await fetch("/api/admin/users", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to create user");
      }

      toast({
        message: "User created successfully!",
        type: "success",
      });

      // Refresh the page or update the user list
      window.location.reload();
    } catch (error) {
      toast({
        message:
          error instanceof Error ? error.message : "Failed to create user",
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
        variant="secondary"
        onClick={() => setIsModalOpen(true)}
        className="text-lg font-semibold shadow shadow-black"
      >
        <UserPlus className="mr-2 h-6 w-6 font-bold" />
        Add User
      </Button>

      <UserFormModal
        isOpen={isModalOpen}
        loading={isSubmitting}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateUser}
      />
    </>
  );
}
