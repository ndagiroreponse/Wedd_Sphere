import { useState, useEffect, useCallback } from "react";
import { User } from "@prisma/client";
import { useToast } from "@/components/toast-provider";

export function useUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { toast } = useToast();

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/admin/users");
      if (!response.ok) throw new Error("Failed to fetch users");
      const data = await response.json();
      setUsers(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch users");
      if (err instanceof Error) {
        toast({
          message: err.message,
          type: "error",
        });
      }
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const createUser = async (userData: Partial<User>) => {
    try {
      const response = await fetch("/api/admin/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(userData),
      });
      if (!response.ok) throw new Error("Failed to create user");
      await fetchUsers();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create user");
      if (err instanceof Error) {
        toast({
          message: err.message,
          type: "error",
        });
      }
      return false;
    }
  };

  const updateUser = async (userId: string, userData: Partial<User>) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(userData),
      });
      if (!response.ok) throw new Error("Failed to update user");
      await fetchUsers();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update user");
      if (err instanceof Error) {
        toast({
          message: err.message,
          type: "error",
        });
      }
      return false;
    }
  };

  const deleteUser = async (userId: string) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete user");
      await fetchUsers();
      return true;
    } catch (err) {
      if (err instanceof Error) {
        toast({
          message: err.message,
          type: "error",
        });
      }
      setError(err instanceof Error ? err.message : "Failed to delete user");
      return false;
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  return {
    users,
    loading,
    error,
    createUser,
    updateUser,
    deleteUser,
    refresh: fetchUsers,
  };
}
