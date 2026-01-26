"use client";

import React, { useState } from "react";
import Link from "next/link";
import { UserDropdown } from "../headers/UserDropdown";
import { Menu, X } from "lucide-react";
import Image from "next/image";

const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  const toggleMenu = () => setMenuOpen(!menuOpen);

  return (
    <header className="fixed top-0 left-0 w-full bg-white/90 backdrop-blur-md shadow-sm z-50">
      <div className="container mx-auto flex justify-between items-center py-4 px-6">
        {/* Logo */}
        <div className="text-2xl font-bold text-[#EED7C4]">
          <Link href="/" className="flex">
            <Image
              src="/images/logo.png"
              alt="Logo"
              width={45}
              height={45}
              className="rounded-full"
            />
            <p className="grid text-sm ml-2">
              <span className="block">Wedd</span>
              <span className="block">Sphere</span>
            </p>
          </Link>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden md:flex space-x-6 items-center">
          <Link
            href="/"
            className="text-gray-700 hover:text-[#EED7C4] transition"
          >
            Home
          </Link>
          <Link
            href="/vendors"
            className="text-gray-700 hover:text-[#EED7C4] transition"
          >
            Vendors
          </Link>
          <Link
            href="/inspiration"
            className="text-gray-700 hover:text-[#EED7C4] transition"
          >
            Inspiration
          </Link>
          <Link
            href="/planning-tools"
            className="text-gray-700 hover:text-[#EED7C4] transition"
          >
            Planning Tools
          </Link>
          <Link
            href="/about"
            className="text-gray-700 hover:text-[#EED7C4] transition"
          >
            About Us
          </Link>
          <Link
            href="/contact"
            className="text-gray-700 hover:text-[#EED7C4] transition"
          >
            Contact Us
          </Link>
          <UserDropdown />
        </nav>

        {/* Mobile Menu Toggle */}
        <div className="md:hidden">
          <button
            onClick={toggleMenu}
            className="text-gray-700 hover:text-[#EED7C4] transition"
            aria-label="Toggle Menu"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      {menuOpen && (
        <div className="md:hidden bg-white shadow-md px-6 py-4 space-y-4">
          <Link
            href="/"
            className="block text-gray-700 hover:text-[#EED7C4] transition"
            onClick={toggleMenu}
          >
            Home
          </Link>
          <Link
            href="/vendors"
            className="block text-gray-700 hover:text-[#EED7C4] transition"
            onClick={toggleMenu}
          >
            Vendors
          </Link>
          <Link
            href="/inspiration"
            className="block text-gray-700 hover:text-[#EED7C4] transition"
            onClick={toggleMenu}
          >
            Inspiration
          </Link>
          <Link
            href="/planning-tools"
            className="block text-gray-700 hover:text-[#EED7C4] transition"
            onClick={toggleMenu}
          >
            Planning Tools
          </Link>
          <Link
            href="/about"
            className="text-gray-700 hover:text-[#EED7C4] transition"
          >
            About Us
          </Link>
          <Link
            href="/contact"
            className="text-gray-700 hover:text-[#EED7C4] transition"
          >
            Contact Us
          </Link>
          <div onClick={toggleMenu}>
            <UserDropdown />
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
