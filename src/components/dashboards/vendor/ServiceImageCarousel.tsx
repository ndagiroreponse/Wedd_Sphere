"use client";

import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import Image from "next/image";

interface ServiceImageCarouselProps {
  images: string[];
  duration?: number; // Auto-scroll duration in seconds (optional)
}

export function ServiceImageCarousel({
  images,
  duration = 0, // 0 means no auto-scroll
}: ServiceImageCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (!duration || duration <= 0 || images.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % images.length);
    }, duration * 1000);

    return () => clearInterval(interval);
  }, [images.length, duration]);

  const goToNext = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % images.length);
  };

  const goToPrevious = () => {
    setCurrentIndex(
      (prevIndex) => (prevIndex - 1 + images.length) % images.length
    );
  };

  if (!images.length) {
    return (
      <div className="w-full h-16 bg-gray-100 rounded-md flex items-center justify-center text-gray-400">
        No image
      </div>
    );
  }

  if (images.length === 1) {
    return (
      <div className="relative w-full h-16 overflow-hidden rounded-md">
        <Image
          src={images[0]}
          alt="Service"
          className="w-full h-full object-cover"
          width={500}
          height={500}
        />
      </div>
    );
  }

  return (
    <div className="relative w-full h-16 overflow-hidden rounded-md">
      <Image
        width={500}
        height={500}
        src={images[currentIndex]}
        alt={`Service ${currentIndex + 1}`}
        className="w-full h-full object-cover"
      />

      <div className="absolute inset-0 flex items-center justify-between">
        <Button
          size="icon"
          variant="ghost"
          className="h-6 w-6 rounded-full bg-white/70 backdrop-blur-sm text-gray-800 hover:bg-white/90"
          onClick={goToPrevious}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>

        <Button
          size="icon"
          variant="ghost"
          className="h-6 w-6 rounded-full bg-white/70 backdrop-blur-sm text-gray-800 hover:bg-white/90"
          onClick={goToNext}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      <div className="absolute bottom-1 left-0 right-0 flex justify-center gap-1">
        {images.map((_, index) => (
          <div
            key={index}
            className={`h-1 w-1 rounded-full ${
              index === currentIndex ? "bg-white" : "bg-white/50"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
