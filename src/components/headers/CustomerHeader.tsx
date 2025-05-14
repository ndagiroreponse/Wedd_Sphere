"use client";

import { ThemeToggle } from "@/components/ui/theme-toggle";
import { NotificationCenter } from "@/components/notifications/NotificationCenter";
import { UserDropdown } from "./UserDropdown";
import { FiSearch } from "react-icons/fi";
import { useSession } from "next-auth/react";

export function CustomerHeader() {
  const { data: session, status } = useSession();

  return (
    <header className="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-10">
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center space-x-4">
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search vendors or services..."
              className="hidden md:block pl-10 pr-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-transparent focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
            />
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <NotificationCenter />
          <ThemeToggle />
          <UserDropdown
            userType="customer"
            userImage={status === "authenticated" ? session.user.image : ""}
          />
        </div>
      </div>
    </header>
  );
}
