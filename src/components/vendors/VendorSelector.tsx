"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Vendor } from "@/types/vendor";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";

interface VendorSelectorProps {
  selectedVendor: Vendor | null;
  onSelect: (vendor: Vendor | null) => void;
}

export function VendorSelector({
  selectedVendor,
  onSelect,
}: VendorSelectorProps) {
  const [open, setOpen] = useState(false);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVendors = async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/vendors");
        const data = await response.json();
        setVendors(data.vendors || []);
      } catch (error) {
        console.error("Failed to fetch vendors:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchVendors();
  }, []);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
        >
          <div className="flex items-center gap-2 truncate">
            {selectedVendor ? (
              <div className="flex items-center gap-2 w-full">
                <Avatar className="h-5 w-5">
                  <AvatarImage src={selectedVendor.image} />
                  <AvatarFallback>
                    {selectedVendor.businessName?.[0] ||
                      selectedVendor?.name?.[0] ||
                      "V"}
                  </AvatarFallback>
                </Avatar>
                <span className="truncate flex-1">
                  {selectedVendor.businessName || selectedVendor.name}
                </span>
                <Check
                  className={cn(
                    "h-4 w-4",
                    selectedVendor?.id === selectedVendor.id
                      ? "opacity-100"
                      : "opacity-0"
                  )}
                />
              </div>
            ) : (
              "Select vendor..."
            )}
          </div>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[300px] p-0 bg-white shadow-2xl shadow-black rounded-md border border-[#EED7C4]">
        <Command>
          <CommandInput placeholder="Search vendors..." />
          <CommandEmpty>No vendor found.</CommandEmpty>
          {loading ? (
            <div className="p-4 space-y-2">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : (
            <CommandGroup className="max-h-[300px] overflow-y-auto">
              <AnimatePresence>
                {vendors.map((vendor) => (
                  <motion.div
                    key={vendor.id}
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    transition={{ duration: 0.2 }}
                  >
                    <CommandItem
                      value={vendor.businessName || vendor.id}
                      onSelect={() => {
                        onSelect(
                          selectedVendor?.id === vendor.id ? null : vendor
                        );
                        setOpen(false);
                      }}
                    >
                      <div className="flex items-center gap-2 w-full">
                        <Avatar className="h-5 w-5">
                          <AvatarImage src={vendor.image} />
                          <AvatarFallback>
                            {vendor.businessName?.[0] ||
                              selectedVendor?.name?.[0] ||
                              "V"}
                          </AvatarFallback>
                        </Avatar>
                        <span className="truncate flex-1">
                          {vendor.businessName || vendor.name}
                        </span>
                        <Check
                          className={cn(
                            "h-4 w-4",
                            selectedVendor?.id === vendor.id
                              ? "opacity-100"
                              : "opacity-0"
                          )}
                        />
                      </div>
                    </CommandItem>
                  </motion.div>
                ))}
              </AnimatePresence>
            </CommandGroup>
          )}
        </Command>
      </PopoverContent>
    </Popover>
  );
}
