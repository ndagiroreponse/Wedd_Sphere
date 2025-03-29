import { Vendor } from "@/types/vendor";

export async function getFeaturedVendors(): Promise<Vendor[]> {
  try {
    const vendors: Vendor[] = [
      {
        id: "1",
        businessName: "Elegant Wedding Venues",
        category: "VENUE",
        description:
          "Luxurious venues with stunning views for your perfect day",
        services: [],
        gallery: ["/images/venue-1.jpeg"],
        pricing: [
          {
            id: "1",
            serviceId: "1",
            price: 5000,
            description: "Basic package",
          },
        ],
        reviews: [
          {
            id: "1",
            rating: 4,
            comment: "Great venue!",
            userId: "10",
            createdAt: new Date(),
          },
          {
            id: "2",
            rating: 4.5,
            comment: "Great venue!",
            userId: "4",
            createdAt: new Date(),
          },
          {
            id: "3",
            rating: 4.2,
            comment: "Great venue!",
            userId: "2",
            createdAt: new Date(),
          },
        ],
        createdAt: new Date(),
        updatedAt: new Date(),
        userId: "1",
      },
      {
        id: "2",
        businessName: "Elegant Wedding Venues",
        category: "VENUE",
        description:
          "Luxurious venues with stunning views for your perfect day",
        services: [],
        gallery: ["/images/venue-2.jpeg"],
        pricing: [
          {
            id: "2",
            serviceId: "2",
            price: 5000,
            description: "Basic package",
          },
        ],
        reviews: [
          {
            id: "1",
            rating: 4.6,
            comment: "Great venue!",
            userId: "10",
            createdAt: new Date(),
          },
          {
            id: "2",
            rating: 4.7,
            comment: "Great venue!",
            userId: "4",
            createdAt: new Date(),
          },
          {
            id: "3",
            rating: 4.2,
            comment: "Great venue!",
            userId: "2",
            createdAt: new Date(),
          },
        ],
        createdAt: new Date(),
        updatedAt: new Date(),
        userId: "2",
      },
      {
        id: "3",
        businessName: "Elegant Wedding Venues",
        category: "VENUE",
        description:
          "Luxurious venues with stunning views for your perfect day",
        services: [],
        gallery: ["/images/venue-3.jpeg"],
        pricing: [
          {
            id: "3",
            serviceId: "3",
            price: 5000,
            description: "Basic package",
          },
        ],
        reviews: [
          {
            id: "1",
            rating: 4,
            comment: "Great venue!",
            userId: "10",
            createdAt: new Date(),
          },
          {
            id: "2",
            rating: 4.5,
            comment: "Great venue!",
            userId: "4",
            createdAt: new Date(),
          },
          {
            id: "3",
            rating: 3.2,
            comment: "Great venue!",
            userId: "2",
            createdAt: new Date(),
          },
        ],
        createdAt: new Date(),
        updatedAt: new Date(),
        userId: "3",
      },
    ];
    return vendors as unknown as Vendor[];
  } catch (error) {
    console.error("Error fetching featured vendors:", error);
    return [];
  }
}
