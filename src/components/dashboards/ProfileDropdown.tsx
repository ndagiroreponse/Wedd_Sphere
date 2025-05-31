import React from "react";
import { User, Settings, LogOut } from "lucide-react";

import { Button } from "../ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import Link from "next/link";

interface ProfileDropdownProps {
  userType: "admin" | "vendor" | "customer";
}

export const getInitials = (userType?: string) => {
  switch (userType) {
    case "admin":
      return "AD";
    case "vendor":
      return "VE";
    default:
      return "CU";
  }
};

const ProfileDropdown: React.FC<ProfileDropdownProps> = ({ userType }) => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="User profile">
          <Avatar>
            <AvatarImage src="" />
            <AvatarFallback>{getInitials(userType)}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem>
          <User className="mr-2 h-4 w-4" />
          <span>Profile</span>
        </DropdownMenuItem>
        <DropdownMenuItem>
          <Settings className="mr-2 h-4 w-4" />
          <span>Settings</span>
        </DropdownMenuItem>
        <DropdownMenuItem>
          <Link href="/api/auth/signout" className="flex items-center">
            <LogOut className="mr-2 h-4 w-4" />
            <span>Logout</span>
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default ProfileDropdown;
