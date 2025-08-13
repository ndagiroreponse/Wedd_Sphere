import CustomerFavoritesCompnonent, {
  FavoriteSkeleton,
} from "@/components/dashboards/customer/CustomerFavoritesCompnonent";
import { Metadata } from "next";

import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Favorites | Wedding Marketplace",
  description: "Your saved vendors and services",
};

export default function FavoritesPage() {
  return (
    <Suspense fallback={<FavoriteSkeleton />}>
      <CustomerFavoritesCompnonent />
    </Suspense>
  );
}
