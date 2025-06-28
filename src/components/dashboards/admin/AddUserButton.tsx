"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { UserPlus } from "lucide-react";
import { UserFormModal } from "@/components/ui/modals/UserFormModal";
import { useToast } from "@/components/toast-provider";
import { UserFormData } from "@/types/user";

export function AddUserButton() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleCreateUser = async (userData: UserFormData) => {
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("name", userData.name);
      formData.append("email", userData.email);
      // Password - only append if it exists and is not empty
      if (userData.password && userData.password.trim() !== "") {
        formData.append("password", userData.password);
      }
      formData.append("role", userData.role);
      if (userData.phone) formData.append("phone", userData.phone);
      if (userData.image) formData.append("image", userData.image);
      formData.append("interests", JSON.stringify(userData.interests || []));

      const response = await fetch("/api/admin/users", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to create user");
      }

      toast({ message: "User created successfully!", type: "success" });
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
