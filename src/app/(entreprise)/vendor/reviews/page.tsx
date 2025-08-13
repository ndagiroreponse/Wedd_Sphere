import { Metadata } from "next";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ReviewStatsCards } from "@/components/dashboards/vendor/ReviewStatsCards";
import { ReviewList } from "@/components/dashboards/reviews/ReviewList";

export const metadata: Metadata = {
  title: "Reviews | Vendor Dashboard",
  description: "View and respond to customer reviews",
};

export default function VendorReviewsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Customer Reviews</h1>

      <ReviewStatsCards />

      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">All Reviews</TabsTrigger>
          <TabsTrigger value="unanswered">Unanswered</TabsTrigger>
          <TabsTrigger value="positive">Positive (4-5★)</TabsTrigger>
          <TabsTrigger value="negative">Negative (1-3★)</TabsTrigger>
        </TabsList>
        <TabsContent value="all">
          <ReviewList />
        </TabsContent>
        <TabsContent value="unanswered">
          <ReviewList unansweredOnly />
        </TabsContent>
        <TabsContent value="positive">
          <ReviewList minRating={4} />
        </TabsContent>
        <TabsContent value="negative">
          <ReviewList maxRating={3} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
