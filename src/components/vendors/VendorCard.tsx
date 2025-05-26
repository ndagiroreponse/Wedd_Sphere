"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  Star,
  Heart,
  Share2,
  Calendar,
  ChevronRight,
  StarHalf,
} from "lucide-react";
import { Button } from "../ui/button";
import { Vendor } from "@/types/vendor";
import { useToast } from "@/components/toast-provider";
import { useRouter } from "next/navigation";
import { RatingModal } from "@/components/ui/modals/RatingModal";
import { ConfirmationModal } from "@/components/ui/modals/ConfirmationModal";
import { ServiceCard } from "./ServiceCard";
import { ScrollArea } from "../ui/scroll-area";
import { addToFavorites, removeFromFavorites } from "@/actions/favorites";
import { referFriend } from "@/actions/referrals";
import { checkBookingEligibility } from "@/actions/bookings";
import { AnimatedBadges } from "../ui/AnimatedBadges";
import { useSession } from "next-auth/react";

interface VendorCardProps {
  vendor: Vendor;
  showServices?: boolean;
  showActions?: boolean;
  onRefresh?: () => void; // Optional callback to refresh parent component
}

export const VendorCard: React.FC<VendorCardProps> = ({
  vendor,
  showServices = false,
  showActions = true,
  onRefresh,
}) => {
  const { status } = useSession();
  const router = useRouter();
  const { toast } = useToast();
  const [isRating, setIsRating] = useState(false);
  const [isRatingModalOpen, setIsRatingModalOpen] = useState(false);
  const [isFavoriteModalOpen, setIsFavoriteModalOpen] = useState(false);
  const [isReferModalOpen, setIsReferModalOpen] = useState(false);
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState({
    favorite: false,
    refer: false,
    book: false,
  });

  const averageRating = vendor.reviews?.length
    ? vendor.reviews.reduce((sum, review) => sum + review.rating, 0) /
      vendor.reviews.length
    : 0;

  // Sort services by price low to high
  const sortedServices = vendor.services
    ? [...vendor.services].sort((a, b) => a.price - b.price)
    : [];

  const handleFavorite = async () => {
    setLoading({ ...loading, favorite: true });
    try {
      if (vendor.isSubscribed) {
        await removeFromFavorites(vendor.id);
        toast({
          message: "Removed from favorites",
          type: "success",
        });
      } else {
        await addToFavorites(vendor.id);
        toast({
          message: "Added to favorites",
          type: "success",
        });
      }
      router.refresh();
    } catch (error) {
      toast({
        message:
          error instanceof Error ? error.message : "Failed to update favorites",
        type: "error",
      });
    } finally {
      setLoading({ ...loading, favorite: false });
      setIsFavoriteModalOpen(false);
      if (onRefresh) onRefresh();
    }
  };

  const handleRefer = async () => {
    setLoading({ ...loading, refer: true });
    try {
      await referFriend(vendor.id, email);
      toast({
        message: "Referral sent successfully",
        type: "success",
      });
      setIsReferModalOpen(false);
      setEmail("");
    } catch (error) {
      toast({
        message:
          error instanceof Error ? error.message : "Failed to send referral",
        type: "error",
      });
    } finally {
      setLoading({ ...loading, refer: false });
      if (onRefresh) onRefresh(); // Call parent refresh if provided
    }
  };

  const handleBook = async () => {
    setLoading({ ...loading, book: true });
    try {
      const eligible = await checkBookingEligibility(vendor.id);
      if (eligible) {
        router.push(`/bookings/new?vendorId=${vendor.id}`);
      } else {
        toast({
          message: "This vendor is not currently available for booking",
          type: "error",
        });
      }
    } catch (error) {
      toast({
        message:
          error instanceof Error
            ? error.message
            : "Failed to check availability",
        type: "error",
      });
    } finally {
      setLoading({ ...loading, book: false });
      setIsBookModalOpen(false);
      if (onRefresh) onRefresh(); // Call parent refresh if provided
    }
  };

  const handleRatingSubmit = async (rating: number, comment: string) => {
    setIsRating(true);
    try {
      const response = await fetch("/api/customer/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          vendorId: vendor.id,
          rating,
          comment,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to submit review");
      }

      toast({
        message: "Review submitted successfully",
        type: "success",
      });
      router.refresh();
      if (onRefresh) onRefresh(); // Call parent refresh if provided

      // Wait second before closing modal to show success message
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setIsRatingModalOpen(false);
    } catch (error) {
      toast({
        message:
          error instanceof Error ? error.message : "Failed to submit review",
        type: "error",
      });
    } finally {
      setIsRating(false);
      setIsRatingModalOpen(false);
      if (onRefresh) onRefresh(); // Call parent refresh if provided
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden dark:bg-gray-800 transition-all hover:shadow-lg">
      {/* Cover Image Section */}
      <div className="relative h-48 w-full group">
        <Image
          src={vendor.image || "/images/placeholder.jpeg"}
          alt={vendor.businessName || vendor.name || "Vendor"}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
        {showActions && (
          <div className="absolute top-2 right-2 flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              variant={vendor.isSubscribed ? "destructive" : "outline"}
              size="icon"
              className={`rounded-full w-8 h-8 ${
                vendor.isSubscribed ? "bg-pink-500" : "bg-white"
              } `}
              onClick={() => setIsFavoriteModalOpen(true)}
              disabled={loading.favorite}
            >
              <Heart
                className={`h-4 w-4 ${
                  vendor.isSubscribed ? "fill-yellow-500" : ""
                }`}
              />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="rounded-full w-8 h-8"
              onClick={() => setIsReferModalOpen(true)}
            >
              <Share2 className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>

      <div className="p-4">
        <div className="grid lg:flex justify-between items-start gap-1">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white line-clamp-1">
              {vendor.businessName || vendor.name}
            </h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {vendor.category}
            </p>
          </div>
          <div className="flex items-center bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-full">
            <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
            <span className="ml-1 text-sm font-medium text-gray-700 dark:text-gray-300">
              {vendor.rating || averageRating.toFixed(1)} (
              {vendor.reviewCount || vendor.reviews?.length || 0})
            </span>
          </div>
        </div>

        {/* Animated Interests Badges */}
        {vendor.interests && vendor.interests?.length > 0 && (
          <div className="mt-2">
            <h4 className="text-md font-medium m-2">Interests</h4>
            <AnimatedBadges items={vendor.interests} />
          </div>
        )}

        <p className="mt-2 text-sm text-gray-700 dark:text-gray-300 line-clamp-2">
          {vendor.description}
        </p>

        {showServices && sortedServices.length > 0 && (
          <div className="mt-4">
            <h4 className="text-sm font-medium mb-2">Services</h4>
            <ScrollArea className="h-[150px]">
              <div className="space-y-2 pr-2">
                {sortedServices.map((service) => (
                  <ServiceCard key={service.id} service={service} />
                ))}
              </div>
            </ScrollArea>
          </div>
        )}

        <div className="mt-4 flex justify-between items-center">
          <div>
            {sortedServices.length > 0 && (
              <span className="text-sm font-semibold text-green-500 dark:text-white mr-2 lg:mr-6">
                From RWF{sortedServices[0].price.toFixed(2)}
              </span>
            )}
            {vendor.location && (
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {vendor.location.city}, {vendor.location.state}
              </p>
            )}
          </div>
          <div className="grid w-full space-x-1 gap-1">
            <div>
              {status === "authenticated" && showActions && (
                <div className="flex justify-between items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsRatingModalOpen(true)}
                    className="bg-gray-100 dark:bg-gray-700 p-1"
                  >
                    <Star className="h-4 w-4 fill-yellow-500" />
                    <StarHalf className="h-4 w-4 fill-yellow-500" />
                    Rate
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => setIsBookModalOpen(true)}
                    loading={loading.book}
                    className="bg-amber-500 p-1"
                  >
                    <Calendar className="h-4 w-4" />
                    Book
                  </Button>
                </div>
              )}
            </div>
            <Button size="sm" className="bg-pink-500 text-white p-1">
              View Details <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Rating Modal */}
      <RatingModal
        loading={isRating}
        isOpen={isRatingModalOpen}
        onClose={() => setIsRatingModalOpen(false)}
        onSubmit={handleRatingSubmit}
      />

      {/* Favorite Confirmation Modal */}
      <ConfirmationModal
        isOpen={isFavoriteModalOpen}
        onClose={() => setIsFavoriteModalOpen(false)}
        onConfirm={handleFavorite}
        title={
          vendor.isSubscribed ? "Remove from favorites?" : "Add to favorites?"
        }
        description={
          vendor.isSubscribed
            ? "This vendor will be removed from your favorites list."
            : "This vendor will be added to your favorites list for easy access."
        }
        confirmText={vendor.isSubscribed ? "Remove" : "Add"}
        variant={vendor.isSubscribed ? "destructive" : "default"}
        loading={loading.favorite}
      />

      {/* Refer Friend Modal */}
      <ConfirmationModal
        isOpen={isReferModalOpen}
        onClose={() => setIsReferModalOpen(false)}
        onConfirm={handleRefer}
        title="Refer this vendor to a friend"
        description="Enter friend's email address to send a referral."
        confirmText="Send Referral"
        variant="success"
        loading={loading.refer}
      />

      {/* Booking Confirmation Modal */}
      <ConfirmationModal
        isOpen={isBookModalOpen}
        onClose={() => setIsBookModalOpen(false)}
        onConfirm={handleBook}
        title="Book this vendor?"
        description="You'll be able to select services and availability on the next screen."
        confirmText="Continue to Booking"
        variant="success"
        loading={loading.book}
      />
    </div>
  );
};
