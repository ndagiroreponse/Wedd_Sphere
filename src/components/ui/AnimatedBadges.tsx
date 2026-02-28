"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

// Simplified palette: limit to a 2-3 color system for badges
const ACCENT =
  "bg-[#EED7C4] text-purple-900 dark:bg-purple-900 dark:text-[#EED7C4]";
const NEUTRAL = "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300";
const SUBTLE =
  "bg-white/90 border border-gray-200 text-gray-800 dark:bg-gray-800 dark:text-gray-200";

const colorMap = {
  VENUE: ACCENT,
  CATERING: NEUTRAL,
  PHOTOGRAPHY: SUBTLE,
  FLOWERS: ACCENT,
  MUSIC: NEUTRAL,
  PLANNER: SUBTLE,
  VIDEOGRAPHER: ACCENT,
  BAKERY: NEUTRAL,
  OFFICIANT: ACCENT,
  TRANSPORTATION: NEUTRAL,
  RENTALS: ACCENT,
  STATIONERY: SUBTLE,
  HAIR_MAKEUP: ACCENT,
  ATTIRE: ACCENT,
  JEWELRY: SUBTLE,
  FAVORS: ACCENT,
  DEFAULT: NEUTRAL,
};

interface AnimatedBadgesProps {
  items: string[];
  className?: string;
  maxItems?: number;
}

export const AnimatedBadges = ({
  items,
  className,
  maxItems = 5,
}: AnimatedBadgesProps) => {
  if (!items || items.length === 0) return null;

  const visibleItems = items.slice(0, maxItems);
  const remainingCount = items.length - maxItems;

  return (
    <div className={cn("flex flex-wrap gap-2 overflow-hidden", className)}>
      {visibleItems.map((item, index) => (
        <motion.span
          key={item}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: index * 0.05 }}
          className={cn(
            "text-xs font-medium px-2.5 py-0.5 rounded-full whitespace-nowrap",
            colorMap[item as keyof typeof colorMap] || colorMap.DEFAULT,
          )}
        >
          {item.replace("_", " ")}
        </motion.span>
      ))}
      {remainingCount > 0 && (
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300"
        >
          +{remainingCount} more
        </motion.span>
      )}
    </div>
  );
};
