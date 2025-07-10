import React from "react";
import { UserDropdown } from "../headers/UserDropdown";
import Link from "next/link";

const Header = () => {
  return (
    <header className="fixed top-0 left-0 w-full bg-white/90 backdrop-blur-md shadow-sm z-50">
      <div className="container mx-auto flex justify-between items-center py-4 px-6">
        <div className="text-2xl font-bold text-pink-600">WeddingConnect</div>
        <nav className="flex space-x-6">
          <Link
            href="/vendors"
            className="text-gray-700 hover:text-pink-600 transition"
          >
            Vendors
          </Link>
          <Link
            href="#"
            className="text-gray-700 hover:text-pink-600 transition"
          >
            Inspiration
          </Link>
          <Link
            href="#"
            className="text-gray-700 hover:text-pink-600 transition"
          >
            Planning Tools
          </Link>
          <UserDropdown />
        </nav>
      </div>
    </header>
  );
};
export default Header;
