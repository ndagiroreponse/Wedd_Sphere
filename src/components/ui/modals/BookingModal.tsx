"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Control, FieldValues, useForm } from "react-hook-form";
import { z } from "zod";
import { Modal } from "@/components/ui/modal";
import { Form } from "@/components/ui/forms/form";
import { FormInput } from "@/components/ui/forms/form-input";
import { Button } from "@/components/ui/button";
import { BookingWithRelations } from "@/types";

const bookingSchema = z.object({
  date: z.date(),
  startTime: z.string().min(1, "Start time is required"),
  endTime: z.string().min(1, "End time is required"),
  guests: z.number().min(1, "At least 1 guest is required"),
  notes: z.string().optional(),
});

type BookingFormData = z.infer<typeof bookingSchema>;

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: BookingFormData) => void;
  loading?: boolean;
  booking?: BookingWithRelations;
  service?: {
    id: string;
    name: string;
    duration: number;
    minGuests?: number;
    maxGuests?: number;
  };
}

export function BookingModal({
  isOpen,
  onClose,
  onSubmit,
  loading,
  booking,
  service,
}: BookingModalProps) {
  const form = useForm<BookingFormData>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      date: booking?.date ? new Date(booking.date) : new Date(),
      startTime: booking?.startTime || "10:00",
      endTime: booking?.endTime || "12:00",
      guests: booking?.guests || service?.minGuests || 1,
      notes: booking?.notes || "",
    },
  });

  const handleSubmit = (values: BookingFormData) => {
    onSubmit(values);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={booking ? "Edit Booking" : "New Booking"}
      description={
        service
          ? `Booking for ${service.name} (${service.duration} hours)`
          : undefined
      }
    >
      <Form form={form} onSubmit={handleSubmit} className="space-y-4">
        <div>
          <FormInput
            control={form.control as unknown as Control<FieldValues>}
            name="date"
            label="Date"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <FormInput
            control={form.control as unknown as Control<FieldValues>}
            name="startTime"
            label="Start Time"
          />
          <FormInput
            control={form.control as unknown as Control<FieldValues>}
            name="endTime"
            label="End Time"
          />
        </div>

        <FormInput
          control={form.control as unknown as Control<FieldValues>}
          name="guests"
          label="Number of Guests"
          type="number"
          min={service?.minGuests || 1}
          max={service?.maxGuests}
        />

        <FormInput
          control={form.control as unknown as Control<FieldValues>}
          name="notes"
          label="Additional Notes"
          placeholder="Any special requests?"
          optional
        />

        <div className="flex justify-end space-x-3 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            {booking ? "Update Booking" : "Confirm Booking"}
          </Button>
        </div>
      </Form>
    </Modal>
  );
}
