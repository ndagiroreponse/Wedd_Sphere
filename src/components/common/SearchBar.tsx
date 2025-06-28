"use client";

import { motion } from "framer-motion";
import { SearchIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import { Input } from "../ui/input";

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
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return (
      <div className={cn("relative w-full", className)}>
        <div className="w-full pl-12 pr-4 py-3 rounded-full border border-gray-300 bg-gray-100 h-[48px]" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={cn("relative w-full", className)}
    >
      <Input
        type="text"
        placeholder={placeholder}
        className="w-full pl-12 pr-4 py-3 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
        onChange={(e) => onSearch?.(e.target.value)}
      />
      <SearchIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
    </motion.div>
  );
}
