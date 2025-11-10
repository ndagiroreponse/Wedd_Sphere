import { AboutUsData } from "@/types/about/about.interface";
import { useState, useEffect, useCallback } from "react";

/**
 * Custom hook to fetch and manage About Us page data
 * @returns {Object} Hook return object containing data, loading state, error, and refetch function
 */
export const useAboutUsData = () => {
  const [data, setData] = useState<AboutUsData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);

  /**
   * Fetch About Us data from API
   */
  const fetchData = useCallback(async (): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);

      // Simulate API call - replace with actual API endpoint
      const response = await mockApiCall();

      if (!response) {
        throw new Error("Failed to fetch About Us data");
      }

      setData(response);
    } catch (err) {
      const error =
        err instanceof Error ? err : new Error("Unknown error occurred");
      setError(error);
      console.error("Error fetching About Us data:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Mock API call - replace with actual API implementation
   */
  const mockApiCall = async (): Promise<AboutUsData> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          hero: {
            title: "Wedding Sphere",
            subtitle: "Connecting Love, Culture & Creativity.",
            description:
              "The smart way to plan your dream wedding — all in one place.",
            ctaButton: {
              text: "🎉 Start Planning Now",
              onClick: () => console.log("Start planning clicked"),
            },
            backgroundImage: "/images/about/background.jpeg",
          },
          about: {
            title: "Who We Are",
            content:
              "Wedding Sphere is a digital wedding and event platform that connects couples, planners, and service providers in one place. We simplify the planning process by bringing together venues, décor, attire, photography, catering, and entertainment — all powered by technology.",
            mission:
              "Our mission is to help couples plan beautiful, stress-free weddings while promoting local creativity and sustainable event practices.",
          },
          missionVision: {
            mission: {
              title: "Our Mission",
              description:
                "To simplify wedding planning through technology while empowering local vendors and promoting sustainable celebrations.",
            },
            vision: {
              title: "Our Vision",
              description:
                "To become Rwanda's most trusted digital wedding hub — where culture meets innovation and love meets simplicity.",
            },
          },
          coreValues: [
            {
              id: "sustainability",
              icon: "🌍",
              title: "Sustainability",
              description: "We support eco-friendly and local solutions.",
            },
            {
              id: "love-culture",
              icon: "❤️",
              title: "Love & Culture",
              description: "We celebrate Rwandan culture and unity.",
            },
            {
              id: "innovation",
              icon: "💡",
              title: "Innovation",
              description: "We use tech to make planning easier.",
            },
            {
              id: "trust",
              icon: "🤝",
              title: "Trust",
              description: "We ensure transparency with users and vendors.",
            },
            {
              id: "excellence",
              icon: "🎉",
              title: "Excellence",
              description: "We deliver joyful and high-quality experiences.",
            },
          ],
          impactStats: [
            {
              id: "vendors",
              icon: "💍",
              value: "100+",
              label: "Vendors Connected",
            },
            {
              id: "weddings",
              icon: "🎊",
              value: "50+",
              label: "Weddings Simplified",
            },
            {
              id: "districts",
              icon: "🕊️",
              value: "1",
              label: "Active District (Kigali)",
            },
            {
              id: "eco-friendly",
              icon: "🌱",
              value: "Promoting",
              label: "Eco-Friendly Event Practices",
            },
          ],
          gallery: {
            media: [
              {
                id: "gallery-1",
                type: "image",
                url: "/images/about/gallery/wedding-1.jpeg",
                alt: "Beautiful Rwandan wedding ceremony",
              },
              {
                id: "gallery-2",
                type: "image",
                url: "/images/about/gallery/wedding-2.jpeg",
                alt: "Wedding couple celebration",
              },
              {
                id: "gallery-3",
                type: "image",
                url: "/images/about/gallery/wedding-3.jpeg",
                alt: "Traditional wedding attire",
              },
            ],
            video: {
              url: "/images/about/gallery/videos/wedding-sphere-intro.mp4",
              thumbnail: "/images/about/gallery/video-thumbnail.jpeg",
              title: "Wedding Sphere Story",
            },
          },
          cta: {
            title:
              "Ready to plan your dream wedding or grow your wedding business?",
            buttons: [
              {
                id: "vendor-join",
                text: "Join as a Vendor",
                icon: "💍",
                variant: "primary",
                onClick: () => console.log("Join as vendor clicked"),
              },
              {
                id: "start-planning",
                text: "Start Planning Your Wedding",
                icon: "📅",
                variant: "secondary",
                onClick: () => console.log("Start planning wedding clicked"),
              },
            ],
          },
        });
      }, 1500);
    });
  };

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const refetch = useCallback(() => {
    fetchData();
  }, [fetchData]);

  return {
    data,
    isLoading,
    error,
    refetch,
  };
};
