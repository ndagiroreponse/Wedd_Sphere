"use client";

import { useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { useCreateBookingMutation } from "@/store/api/bookingApi";

export default function BookingWidget({
  vendorId,
  services,
}: {
  vendorId: string;
  services: { id: string; name: string; minPrice: number }[];
}) {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [selectedService, setSelectedService] = useState(services[0]?.id);
  const [createBooking] = useCreateBookingMutation();

  const handleBooking = async () => {
    if (!date || !selectedService) return;

    try {
      await createBooking({
        vendorId,
        serviceId: selectedService,
        date: date.toISOString(),
      }).unwrap();
      alert("Booking created successfully!");
    } catch {
      alert("Failed to create booking");
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-lg font-semibold mb-4">Book This Vendor</h3>

      <div className="mb-4">
        <label className="block text-sm font-medium mb-1">Service</label>
        <select
          className="w-full p-2 border rounded"
          value={selectedService}
          onChange={(e) => setSelectedService(e.target.value)}
        >
          {services.map((service) => (
            <option key={service.id} value={service.id}>
              {service.name} (${service.minPrice})
            </option>
          ))}
        </select>
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium mb-1">Date</label>
        <Calendar
          mode="single"
          selected={date}
          onSelect={setDate}
          className="rounded-md border"
        />
      </div>

      <Button onClick={handleBooking} className="w-full">
        Confirm Booking
      </Button>
    </div>
  );
}
