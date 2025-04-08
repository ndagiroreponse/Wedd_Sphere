"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Heart } from "lucide-react";

const WeddingCountdown = () => {
  const [daysLeft, setDaysLeft] = useState(0);

  useEffect(() => {
    // Example wedding date - in a real app this would come from user data
    const weddingDate = new Date();
    weddingDate.setDate(weddingDate.getDate() + 120); // 120 days from now

    const calculateDaysLeft = () => {
      const today = new Date();
      const diffTime = weddingDate.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      setDaysLeft(diffDays);
    };

    calculateDaysLeft();
    const interval = setInterval(calculateDaysLeft, 86400000); // Update daily

    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white shadow rounded-lg overflow-hidden dark:bg-gray-800"
    >
      <div className="p-6">
        <div className="flex items-center">
          <div className="flex-shrink-0 bg-pink-100 p-3 rounded-full dark:bg-pink-900/30">
            <Heart className="h-6 w-6 text-pink-600 dark:text-pink-400" />
          </div>
          <div className="ml-5">
            <h2 className="text-lg font-medium text-gray-900 dark:text-white">
              Wedding Countdown
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {daysLeft} days until your big day!
            </p>
          </div>
        </div>

        <div className="mt-6">
          <div className="relative pt-1">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full text-pink-600 bg-pink-200 dark:bg-pink-900/30">
                  Progress
                </span>
              </div>
              <div className="text-right">
                <span className="text-xs font-semibold inline-block text-pink-600">
                  {Math.min(Math.floor(((120 - daysLeft) / 120) * 100), 100)}%
                </span>
              </div>
            </div>
            <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-pink-200 dark:bg-pink-900/30">
              <motion.div
                initial={{ width: "0%" }}
                animate={{
                  width: `${Math.min(((120 - daysLeft) / 120) * 100, 100)}%`,
                }}
                transition={{ duration: 1 }}
                className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-pink-500"
              ></motion.div>
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-4 gap-4 text-center">
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">Venue</p>
            <p className="text-lg font-medium text-green-600">✓</p>
          </div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">Catering</p>
            <p className="text-lg font-medium text-yellow-500">!</p>
          </div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Photographer
            </p>
            <p className="text-lg font-medium text-green-600">✓</p>
          </div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">Attire</p>
            <p className="text-lg font-medium text-red-500">✗</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default WeddingCountdown;
