"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { FiUser, FiSettings, FiLogOut } from "react-icons/fi";
import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";

interface UserDropdownProps {
  userType: "admin" | "vendor" | "customer";
  userImage: string | null | undefined;
}

export function UserDropdown({ userType, userImage }: UserDropdownProps) {
  const router = useRouter();
  const userLabel = {
    admin: "Admin",
    vendor: "Vendor",
    customer: "Customer",
  }[userType];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <div className="flex items-center space-x-2 cursor-pointer">
          <Avatar className="h-8 w-8">
            <AvatarImage src={userImage || undefined} />
            <AvatarFallback>
              <FiUser className="h-4 w-4" />
            </AvatarFallback>
          </Avatar>
          <span className="font-medium hidden md:inline">{userLabel}</span>
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="w-56 shadow shadow-black bg-white"
        align="end"
      >
        <DropdownMenuItem onClick={() => router.push("/settings")}>
          <FiSettings className="mr-2 h-4 w-4" />
          <span>Settings</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => signOut()}>
          <FiLogOut className="mr-2 h-4 w-4" />
          <span>Log out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
