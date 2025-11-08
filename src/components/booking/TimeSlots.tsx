"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";

interface TimeSlotsProps {
  vendorId: string;
  date: Date;
  selectedTimeSlot: string;
  onSelect: (timeSlot: string) => void;
}

//TODO: Mock time slots - I'd fetch these from your API
const MOCK_TIME_SLOTS = [
  "09:00 AM",
  "11:00 AM",
  "01:00 PM",
  "03:00 PM",
  "05:00 PM",
];

export function TimeSlots({
  vendorId,
  date,
  selectedTimeSlot,
  onSelect,
}: TimeSlotsProps) {
  const [loading, setLoading] = useState(true);
  const [timeSlots, setTimeSlots] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTimeSlots = async () => {
      try {
        setLoading(true);
        // TODO:I would fetch available time slots from your API
        // const response = await fetch(`/api/vendors/${vendorId}/availability?date=${date.toISOString()}`);
        // const data = await response.json();

        // For now, we'll use mock data
        await new Promise((resolve) => setTimeout(resolve, 500)); // Simulate API delay
        setTimeSlots(MOCK_TIME_SLOTS);
      } catch (err) {
        setError("Failed to load available time slots");
        console.error("Error fetching time slots:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchTimeSlots();
  }, [vendorId, date]);

  if (loading) {
    return (
      <div className="text-sm text-gray-500">Loading available times...</div>
    );
  }

  if (error) {
    return <div className="text-sm text-red-500">{error}</div>;
  }

  if (timeSlots.length === 0) {
    return <div className="text-sm text-gray-500">No available time slots</div>;
  }

  return (
    <div className="space-y-2">
      <h4 className="text-sm font-medium">Available Time Slots</h4>
      <div className="flex flex-wrap gap-2">
        {timeSlots.map((timeSlot) => (
          <Button
            key={timeSlot}
            size="sm"
            onClick={() => onSelect(timeSlot)}
            className={`${
              selectedTimeSlot === timeSlot
                ? "bg-[#EED7C4] text-white"
                : "bg-gray-100 text-gray-800 hover:bg-pink-100"
            }`}
          >
            {timeSlot}
          </Button>
        ))}
      </div>
    </div>
  );
}
