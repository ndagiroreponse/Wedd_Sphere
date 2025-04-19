"use client";

import { useState, useEffect, useCallback } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/ui/tables/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Pencil, Trash2, Search, X } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/components/toast-provider";
import { User, UserFormData } from "@/types/user";
import { UserFormModal } from "@/components/ui/modals/UserFormModal";
import { useRouter } from "next/navigation";
import { SearchInput } from "@/components/ui/search-input";
import Image from "next/image";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Role } from "@prisma/client";

export function UserManagementTable() {
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("ALL");
  const { toast } = useToast();
  const router = useRouter();

  // Fetch all users at once instead of with pagination
  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/admin/users?limit=1000"); // Get all users
      if (!response.ok) throw new Error("Failed to fetch users");
      const data = await response.json();
      setUsers(data.data);
      setFilteredUsers(data.data);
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
  }, [toast]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Apply filters whenever search term or role filter changes
  useEffect(() => {
    let filtered = [...users];

    // Apply role filter
    if (roleFilter !== "ALL") {
      filtered = filtered.filter((user) => user.role === roleFilter);
    }

    // Apply search term
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (user) =>
          user.name?.toLowerCase().includes(search) ||
          user.email?.toLowerCase().includes(search) ||
          user.phone?.toLowerCase().includes(search)
      );
    }

    setFilteredUsers(filtered);
  }, [users, searchTerm, roleFilter]);

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/admin/users/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to delete user");
      }

      toast({
        message: "User deleted successfully",
        type: "success",
      });
      fetchUsers();
    } catch (error) {
      if (error instanceof Error) {
        toast({
          message: error.message,
          type: "error",
        });
      }
    }
  };

  const handleSubmit = async (userData: UserFormData) => {
    try {
      const formData = new FormData();

      console.log("The data is: ", userData);
      console.log("Form data is: ", formData);

      formData.append("name", userData.name);
      formData.append("email", userData.email);
      formData.append("role", userData.role);
      if (userData.phone) formData.append("phone", userData.phone);
      if (userData.image) formData.append("image", userData.image);
      formData.append("interests", JSON.stringify(userData.interests || []));

      // Only append password if it's a new user or password was changed
      if (
        !currentUser ||
        (userData.password && userData.password.trim() !== "")
      ) {
        formData.append("password", userData.password || "");
      }

      console.log("The currentUser", currentUser);

      let response;
      if (currentUser && currentUser.id) {
        response = await fetch(`/api/admin/users/${currentUser.id}`, {
          method: "PUT",
          body: formData,
        });

        console.log("The response is: ", response);
      } else {
        response = await fetch("/api/admin/users", {
          method: "POST",
          body: formData,
        });

        console.log("The response is: ", response);
      }

      console.log("The response is: ", response);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Operation failed");
      }

      toast({
        message: currentUser
          ? "User updated successfully"
          : "User created successfully",
        type: "success",
      });

      setIsModalOpen(false);
      fetchUsers();
    } catch (error) {
      if (error instanceof Error) {
        toast({
          message: error.message,
          type: "error",
        });
      }
    }
  };

  const handleUserDetails = (user: User) => {
    // Implementation for viewing detailed user information
    router.push(`/admin/users/${user.id}`);
  };

  const columns: ColumnDef<User>[] = [
    {
      accessorKey: "name",
      header: "Name",
      cell: ({ row }) => (
        <div className="flex items-center space-x-3">
          {row.original.image ? (
            <Image
              src={row.original.image}
              alt={row.original.name || ""}
              className="h-10 w-10 rounded-full"
              width={40}
              height={40}
            />
          ) : (
            <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-600">
              {row.original.name?.[0]?.toUpperCase() || "U"}
            </div>
          )}
          <div>
            <div className="font-medium">{row.original.name}</div>
            <div className="text-sm text-gray-500">{row.original.email}</div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: "role",
      header: "Role",
      cell: ({ row }) => (
        <Badge
          variant={
            row.original.role === "ADMIN"
              ? "default"
              : row.original.role === "VENDOR"
              ? "outline"
              : "secondary"
          }
          className="text-xs py-1"
        >
          {row.original.role}
        </Badge>
      ),
    },
    {
      accessorKey: "interests",
      header: "Interests",
      cell: ({ row }) => (
        <div className="flex flex-wrap gap-1 max-w-xs">
          {row.original.interests && row.original.interests.length > 0 ? (
            row.original.interests.slice(0, 3).map((interest) => (
              <Badge key={interest} variant="secondary" className="text-xs">
                {interest}
              </Badge>
            ))
          ) : (
            <span className="text-gray-400 text-sm">No interests</span>
          )}
          {row.original.interests && row.original.interests.length > 3 && (
            <Badge variant="outline" className="text-xs">
              +{row.original.interests.length - 3} more
            </Badge>
          )}
        </div>
      ),
    },
    {
      accessorKey: "phone",
      header: "Phone",
      cell: ({ row }) => (
        <span className="text-gray-600">{row.original.phone || "—"}</span>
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
            className="bg-white z-50 shadow shadow-black rounded-lg overflow-hidden"
          >
            <DropdownMenuItem
              onClick={() => {
                setCurrentUser(row.original);
                setIsModalOpen(true);
              }}
            >
              <Pencil className="mr-2 h-4 w-4" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleUserDetails(row.original)}>
              <Search className="mr-2 h-4 w-4" />
              View Details
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => row.original.id && handleDelete(row.original.id)}
              className="text-red-600"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  const clearFilters = () => {
    setSearchTerm("");
    setRoleFilter("ALL");
  };

  return (
    <div className="space-y-6">
      {/* Filter controls */}
      <div className="flex flex-col md:flex-row gap-4 items-end justify-between">
        <div className="flex flex-col md:flex-row gap-4 items-end flex-1">
          <div className="w-full md:w-64">
            <SearchInput
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="h-12"
            />
          </div>
          <div className="w-full md:w-48">
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="h-12">
                <SelectValue placeholder="Filter by role" />
              </SelectTrigger>
              <SelectContent className="bg-white shadow shadow-black text-lg">
                <SelectItem value="ALL">All Roles</SelectItem>
                {Object.values(Role).map((role) => (
                  <SelectItem key={role} value={role}>
                    {role}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
      {(searchTerm || roleFilter !== "ALL") && (
        <Button variant="outline" onClick={clearFilters} className="h-12">
          <X className="h-4 w-4 mr-2" />
          Clear Filters
        </Button>
      )}

      {/* Results info */}
      <div className="text-sm text-gray-500">
        {filteredUsers.length === 0 && !loading && (
          <div className="py-8 text-center">
            <p className="font-medium text-gray-600">No users found</p>
            <p className="mt-1">Try changing your search criteria</p>
          </div>
        )}
        {filteredUsers.length > 0 && (
          <div>
            Showing {filteredUsers.length}{" "}
            {filteredUsers.length === 1 ? "user" : "users"}
            {(searchTerm || roleFilter !== "ALL") && " with applied filters"}
          </div>
        )}
      </div>

      {/* Data table */}
      <DataTable
        columns={columns}
        data={filteredUsers}
        loading={loading}
        pagination
      />

      {/* User form modal */}
      <UserFormModal
        isOpen={isModalOpen}
        loading
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmit}
        user={currentUser}
      />
    </div>
  );
}
