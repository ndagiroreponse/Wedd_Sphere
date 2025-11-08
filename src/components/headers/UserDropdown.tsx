"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Button } from "../ui/button";

export const getInitials = (userType?: string) => {
  switch (userType) {
    case "ADMIN":
      return "AD";
    case "VENDOR":
      return "VE";
    case "CUSTOMER":
      return "CU";
    default:
      return "CU";
  }
};

export function UserDropdown() {
  const { data: session, status } = useSession();

  let callbackUrl = "/login";
  const role = session?.user?.role;

  if (role === "ADMIN") {
    callbackUrl = "/admin/dashboard";
  } else if (role === "VENDOR") {
    callbackUrl = "/vendor/dashboard";
  } else {
    callbackUrl = "/dashboard";
  }

  return (
    <>
      {status !== "loading" && status === "unauthenticated" ? (
        <Link
          href="/login"
          className="shadow hover:bg-amber-500 bg-[#EED7C4] rounded-full p-1.5"
        >
          Get Started
        </Link>
      ) : (
        <DropdownMenu>
          <DropdownMenuTrigger
            asChild
            className="shadow hover:bg-amber-500 bg-[#EED7C4] rounded-full"
          >
            <Button variant="ghost" size="icon" aria-label="User profile">
              <Avatar>
                <AvatarImage src="" />
                <AvatarFallback>{getInitials(role)}</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-56 bg-white shadow shadow-black p-4"
            align="end"
            forceMount
          >
            <DropdownMenuLabel className="font-normal">
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="User profile"
                  className="rounded-full shadow shadow-black"
                >
                  <Avatar>
                    <AvatarImage src="" />
                    <AvatarFallback>{getInitials(role)}</AvatarFallback>
                  </Avatar>
                </Button>

                <div className="flex flex-col space-y-1">
                  <p className="text-[#EED7C4] text-sm font-medium leading-none">
                    {session?.user?.name}
                  </p>
                  <p className="text-amber-500 text-xs leading-none text-muted-foreground">
                    {session?.user?.email}
                  </p>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="bg-yellow-500 text-white rounded-lg hover:bg-gray-100 hover:text-black shadow shadow-black">
              <Link href={callbackUrl} className="p-2 font-semibold">
                Your account
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="bg-[#EED7C4] text-white rounded-lg hover:bg-gray-100 hover:text-black shadow shadow-black">
              <Link href="/api/auth/signout" className="p-2 font-semibold">
                Sign out
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </>
  );
}
