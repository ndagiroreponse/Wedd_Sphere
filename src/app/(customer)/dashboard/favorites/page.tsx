import { Metadata } from "next";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FavoriteVendors } from "@/components/dashboards/customer/FavoriteVendors";

export const metadata: Metadata = {
  title: "Favorites | Wedding Marketplace",
  description: "Your saved vendors and services",
};

export default function FavoritesPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Your Favorites</h1>

      <Tabs defaultValue="vendors">
        <TabsList>
          <TabsTrigger value="vendors">Vendors</TabsTrigger>
          <TabsTrigger value="services">Services</TabsTrigger>
          <TabsTrigger value="inspiration">Inspiration</TabsTrigger>
        </TabsList>
        <TabsContent value="vendors">
          <FavoriteVendors type="vendors" />
        </TabsContent>
        <TabsContent value="services">
          <FavoriteVendors type="services" />
        </TabsContent>
        <TabsContent value="inspiration">
          <FavoriteVendors type="inspiration" />
        </TabsContent>
      </Tabs>
    </div>
  );
}
