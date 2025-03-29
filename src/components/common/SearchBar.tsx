"use client";

import { motion } from "framer-motion";
import { SearchIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface SearchBarProps {
  placeholder?: string;
  className?: string;
  onSearch?: (query: string) => void;
}

export default function SearchBar({
  placeholder = "Search...",
  className,
  onSearch,
}: SearchBarProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={cn("relative w-full", className)}
    >
      <input
        type="text"
        placeholder={placeholder}
        className="w-full pl-12 pr-4 py-3 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
        onChange={(e) => onSearch?.(e.target.value)}
      />
      <SearchIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
    </motion.div>
  );
}
