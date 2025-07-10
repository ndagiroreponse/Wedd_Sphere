"use client";

import { useState } from "react";
import { TimeSlots } from "./TimeSlots";
import { Calendar } from "../ui/calendar";

interface CalendarPickerProps {
  vendorId: string;
  onSelect: (date: Date, timeSlot: string) => void;
}

export function CalendarPicker({ vendorId, onSelect }: CalendarPickerProps) {
  const [date, setDate] = useState<Date | undefined>();
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>("");

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold">Select Date</h3>
      <Calendar
        mode="single"
        selected={date}
        onSelect={(selectedDate: Date | undefined) => {
          if (selectedDate) {
            setDate(selectedDate);
            setSelectedTimeSlot("");
          }
        }}
        className="rounded-md border"
        classNames={{
          // Force selected date styling with multiple selectors and better centering
          day_selected:
            "!bg-pink-500 !text-white " +
            "shadow-lg font-semibold " +
            "relative z-10 !important !rounded-full " +
            "flex items-center justify-center " +
            "text-center leading-none " +
            "pl-0.5",

          // Target the day button with selected state and improved centering
          day:
            "h-9 w-9 p-0 font-normal " +
            "[&[aria-selected='true']]:!bg-pink-500 [&[aria-selected='true']]:!text-white [&[aria-selected='true']]:!font-semibold " +
            "[&[aria-selected='true']]:!shadow-lg [&[aria-selected='true']]:!rounded-full " +
            "[&[aria-selected='true']]:flex [&[aria-selected='true']]:items-center [&[aria-selected='true']]:justify-center " +
            "[&[aria-selected='true']]:text-center [&[aria-selected='true']]:leading-none [&[aria-selected='true']]:pl-0.5",

          // Enhanced today styling (but different from selected) with centering
          day_today:
            "bg-blue-100 text-blue-900 ring-1 ring-blue-200 font-semibold rounded-full " +
            "[&[aria-selected='true']]:!bg-pink-500 [&[aria-selected='true']]:!text-white [&[aria-selected='true']]:!ring-0 " +
            "[&[aria-selected='true']]:flex [&[aria-selected='true']]:items-center [&[aria-selected='true']]:justify-center",
        }}
        modifiers={{
          selected: date,
        }}
        modifiersStyles={{
          selected: {
            backgroundColor: "#ec4899",
            color: "white",
            fontWeight: "600",
            boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            lineHeight: "1",
            paddingLeft: "0.125rem",
          },
        }}
      />

      {date && (
        <TimeSlots
          vendorId={vendorId}
          date={date}
          selectedTimeSlot={selectedTimeSlot}
          onSelect={(timeSlot: string) => {
            setSelectedTimeSlot(timeSlot);
            onSelect(date, timeSlot);
          }}
        />
      )}
    </div>
  );
}
