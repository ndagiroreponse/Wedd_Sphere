"use client";

import { Button } from "@/components/ui/button";
import { useToast } from "@/components/toast-provider";
import { useRouter } from "next/navigation";
import { BookingStatus } from "@prisma/client";

interface BookingActionModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookingId: string;
  currentStatus: BookingStatus;
}

export function BookingActionModal({
  isOpen,
  onClose,
  bookingId,
  currentStatus,
}: BookingActionModalProps) {
  const router = useRouter();
  const { toast } = useToast();

  const handleAction = async (action: string) => {
    try {
      const response = await fetch(
        `/api/vendor/bookings/${bookingId}/actions`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ action }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update booking");
      }

      toast({
        title: "Success",
        message: "Booking status updated successfully",
        type: "success",
      });

      router.refresh();
      onClose();
    } catch (error) {
      toast({
        title: "Error",
        message: error instanceof Error ? error.message : "An error occurred",
        type: "error",
      });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h2 className="text-xl font-bold mb-4">Update Booking Status</h2>

        <div className="space-y-3">
          {currentStatus === "PENDING" && (
            <>
              <Button
                className="w-full"
                onClick={() => handleAction("confirm")}
              >
                Confirm Booking
              </Button>
              <Button
                variant="destructive"
                className="w-full"
                onClick={() => handleAction("cancel")}
              >
                Decline Booking
              </Button>
            </>
          )}

          {currentStatus === "CONFIRMED" && (
            <Button className="w-full" onClick={() => handleAction("complete")}>
              Mark as Completed
            </Button>
          )}

          <Button variant="outline" className="w-full" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
}
