"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { useToast } from "@/components/toast-provider";

interface WeddingData {
  weddingDate: string;
  vendorStatus: {
    venue: boolean;
    catering: boolean;
    photographer: boolean;
    attire: boolean;
  };
}

const WeddingCountdown = () => {
  const [daysLeft, setDaysLeft] = useState(0);
  const [weddingData, setWeddingData] = useState<WeddingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { toast } = useToast();

  useEffect(() => {
    const fetchWeddingData = async () => {
      try {
        //TODO: Replace with actual API call to fetch wedding data

        console.log("Fetching wedding data...");

        setWeddingData(null);
        setError(null);
        calculateDaysLeft(new Date());

        // const response = await fetch("/api/customer/wedding");
        // const data = await response.json();

        // if (data.success) {
        //   setWeddingData(data.data);
        //   calculateDaysLeft(new Date(data.data.weddingDate));
        // } else {
        //   setError(data.message || "Failed to load wedding data");
        // }
      } catch (err) {
        if (err instanceof Error) {
          setError(err.message);
          toast({
            message: err.message,
            type: "error",
          });
        }
      } finally {
        setLoading(false);
      }
    };

    fetchWeddingData();
  }, []);

  const calculateDaysLeft = (weddingDate: Date) => {
    const today = new Date();
    const diffTime = weddingDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    setDaysLeft(diffDays);

    // Update daily
    const interval = setInterval(() => {
      const newToday = new Date();
      const newDiffTime = weddingDate.getTime() - newToday.getTime();
      const newDiffDays = Math.ceil(newDiffTime / (1000 * 60 * 60 * 24));
      setDaysLeft(newDiffDays);
    }, 86400000); // 24 hours

    return () => clearInterval(interval);
  };

  const totalDays = Math.max(daysLeft, 0);
  const progressPercentage = Math.min(
    Math.floor(((365 - totalDays) / 365) * 100),
    100
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white shadow shadow-black rounded-lg overflow-hidden dark:bg-gray-800 mb-4"
    >
      <div className="p-6">
        <div className="flex items-center shadow shadow-pink-600 rounded-lg p-4">
          <div className="flex-shrink-0 bg-pink-100 p-3 rounded-full dark:bg-pink-900/30">
            <Heart className="h-6 w-6 text-pink-600 dark:text-pink-400" />
          </div>
          <div className="ml-5">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Wedding Countdown
            </h2>
            {weddingData && (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {totalDays} days until your big day!
              </p>
            )}
            {loading && (
              <div className="bg-white shadow rounded-lg overflow-hidden dark:bg-gray-800 p-6">
                <div className="animate-pulse">
                  <div className="h-6 bg-gray-200 rounded w-1/2 mb-4"></div>
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-6"></div>
                  <div className="h-2 bg-gray-200 rounded mb-2"></div>
                  <div className="h-2 bg-gray-200 rounded mb-6"></div>
                  <div className="grid grid-cols-4 gap-4">
                    {[...Array(4)].map((_, i) => (
                      <div key={i}>
                        <div className="h-4 bg-gray-200 rounded w-3/4 mb-2 mx-auto"></div>
                        <div className="h-6 bg-gray-200 rounded-full w-6 mx-auto"></div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
            {(!weddingData || error) && !loading && (
              <div className="bg-white shadow shadow-amber-400 rounded-lg overflow-hidden dark:bg-gray-800 p-6">
                <div className="text-center">
                  {error || "No wedding data found"}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mt-6">
          <div className="relative pt-1">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full text-pink-600 bg-pink-200 dark:bg-pink-900/30 mb-1">
                  Progress
                </span>
              </div>
              <div className="text-right">
                <span className="text-xs font-semibold inline-block text-pink-600">
                  {progressPercentage}%
                </span>
              </div>
            </div>
            <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-pink-200 dark:bg-pink-900/30">
              <motion.div
                initial={{ width: "0%" }}
                animate={{
                  width: `${progressPercentage}%`,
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
            <p className="text-lg font-medium">
              {weddingData && weddingData.vendorStatus.venue ? (
                <span className="text-green-600">✓</span>
              ) : (
                <span className="text-red-500">✗</span>
              )}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">Catering</p>
            <p className="text-lg font-medium">
              {weddingData && weddingData.vendorStatus.catering ? (
                <span className="text-green-600">✓</span>
              ) : (
                <span className="text-yellow-500">!</span>
              )}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Photographer
            </p>
            <p className="text-lg font-medium">
              {weddingData && weddingData.vendorStatus.photographer ? (
                <span className="text-green-600">✓</span>
              ) : (
                <span className="text-red-500">✗</span>
              )}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">Attire</p>
            <p className="text-lg font-medium">
              {weddingData && weddingData.vendorStatus.attire ? (
                <span className="text-green-600">✓</span>
              ) : (
                <span className="text-red-500">✗</span>
              )}
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default WeddingCountdown;
