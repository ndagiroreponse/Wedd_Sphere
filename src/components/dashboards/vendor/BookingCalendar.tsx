"use client";

import { Calendar } from "@/components/ui/calendar";
import { addDays, format } from "date-fns";
import { DateRange } from "react-day-picker";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar as CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface BookingCalendarProps {
  vendorId: string;
  onDateSelect: (date: DateRange | undefined) => void;
  className?: string;
}

export function BookingCalendar({
  vendorId,
  onDateSelect,
  className,
}: BookingCalendarProps) {
  console.log("BookingCalendar rendered with vendorId:", vendorId);

  const [date, setDate] = useState<DateRange | undefined>({
    from: new Date(),
    to: addDays(new Date(), 2),
  });
  // const [disabledDates, setDisabledDates] = useState<Date[]>([]);
  // const [loading, setLoading] = useState(false);

  // Create static disabledDates data instead of API
  const disabledDates = [
    new Date("2023-10-15"),
    new Date("2023-10-20"),
    new Date("2023-10-25"),
    new Date("2023-10-30"),
  ];

  // useEffect(() => {
  //   const fetchDisabledDates = async () => {
  //     try {
  //       setLoading(true);
  //       const response = await fetch(`/api/vendors/${vendorId}/availability`);
  //       const data = await response.json();
  //       if (response.ok) {
  //         const bookedDates = data.data
  //           .filter(
  //             (avail: { isBooked: boolean; date: string }) => avail.isBooked
  //           )
  //           .map(
  //             (avail: { isBooked: boolean; date: string }) =>
  //               new Date(avail.date)
  //           );
  //         setDisabledDates(bookedDates);
  //       }
  //     } catch (error) {
  //       console.error("Failed to fetch availability", error);
  //     } finally {
  //       setLoading(false);
  //     }
  //   };

  //   fetchDisabledDates();
  // }, [vendorId]);

  useEffect(() => {
    onDateSelect(date);
  }, [date, onDateSelect]);

  return (
    <div className={cn("grid gap-2", className)}>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            id="date"
            variant={"outline"}
            className={cn(
              "w-[300px] justify-start text-left font-normal",
              !date && "text-muted-foreground"
            )}
            // disabled={loading}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {date?.from ? (
              date.to ? (
                <>
                  {format(date.from, "LLL dd, y")} -{" "}
                  {format(date.to, "LLL dd, y")}
                </>
              ) : (
                format(date.from, "LLL dd, y")
              )
            ) : (
              <span>Pick a date</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className="w-auto p-0 bg-white shadow-md rounded-md"
          align="start"
        >
          <Calendar
            initialFocus
            mode="range"
            defaultMonth={date?.from}
            selected={date}
            onSelect={setDate}
            numberOfMonths={2}
            disabled={(day) => {
              return (
                day < new Date() ||
                disabledDates.some(
                  (disabledDate) =>
                    day.toDateString() === disabledDate.toDateString()
                )
              );
            }}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}
