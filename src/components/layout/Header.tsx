import React from "react";

const Header = () => {
  return (
    <header className="fixed top-0 left-0 w-full bg-white/90 backdrop-blur-md shadow-sm z-50">
      <div className="container mx-auto flex justify-between items-center py-4 px-6">
        <div className="text-2xl font-bold text-pink-600">WeddingConnect</div>
        <nav className="flex space-x-6">
          <a href="#" className="text-gray-700 hover:text-pink-600 transition">
            Vendors
          </a>
          <a href="#" className="text-gray-700 hover:text-pink-600 transition">
            Inspiration
          </a>
          <a href="#" className="text-gray-700 hover:text-pink-600 transition">
            Planning Tools
          </a>
          <a href="/login" className="text-pink-600 font-semibold">
            Login
          </a>
        </nav>
      </div>
    </header>
  );
};
export default Header;
