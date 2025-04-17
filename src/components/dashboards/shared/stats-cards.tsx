"use client";

import { motion } from "framer-motion";
import { ArrowUp, ArrowDown } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string | number;
  change?: number;
  icon: React.ReactNode;
  color?: "primary" | "success" | "warning" | "danger";
}

const colorClasses = {
  primary: "bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-300",
  success: "bg-green-100 text-green-600 dark:bg-green-900 dark:text-green-300",
  warning:
    "bg-yellow-100 text-yellow-600 dark:bg-yellow-900 dark:text-yellow-300",
  danger: "bg-red-100 text-red-600 dark:bg-red-900 dark:text-red-300",
};

export const StatsCard = ({
  title,
  value,
  change,
  icon,
  color = "primary",
}: StatsCardProps) => {
  const isPositive = change !== undefined ? change >= 0 : true;

  return (
    <motion.div
      whileHover={{ y: -5 }}
      className={`rounded-xl p-6 shadow-sm ${colorClasses[color]}`}
    >
      <div className="flex justify-between">
        <div>
          <p className="text-sm font-medium">{title}</p>
          <h3 className="text-2xl font-bold mt-1">{value}</h3>
        </div>
        <div className="h-10 w-10 rounded-full bg-white dark:bg-gray-800 flex items-center justify-center">
          {icon}
        </div>
      </div>
      {change !== undefined && (
        <div className="mt-4 flex items-center">
          {isPositive ? (
            <ArrowUp className="h-4 w-4" />
          ) : (
            <ArrowDown className="h-4 w-4" />
          )}
          <span className="ml-1 text-sm font-medium">
            {Math.abs(change)}% {isPositive ? "increase" : "decrease"} from last
            period
          </span>
        </div>
      )}
    </motion.div>
  );
};

interface StatsCardsGridProps {
  cards: StatsCardProps[];
}

export const StatsCardsGrid = ({ cards }: StatsCardsGridProps) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
        >
          <StatsCard {...card} />
        </motion.div>
      ))}
    </div>
  );
};
