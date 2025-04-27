"use client";

import React, { Suspense } from "react";
import VendorStats from "@/components/dashboards/vendor/VendorStats";
import { BookingCalendar } from "@/components/dashboards/vendor/BookingCalendar";
import RecentInquiries from "@/components/dashboards/vendor/RecentInquiries";
import PerformanceChart from "@/components/dashboards/vendor/PerformanceChart";
import { useSession } from "next-auth/react";

const VendorDirectory = () => {
  const { data: session } = useSession();
  return (
    <div className="space-y-6">
      <div className="space-y-6">
        <Suspense fallback={<div>Loading stats...</div>}>
          <VendorStats />
        </Suspense>

        <BookingCalendar
          vendorId={session?.user?.id || ""}
          onDateSelect={(date) => console.log("Date selected:", date)}
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Suspense fallback={<div>Loading performance...</div>}>
              <PerformanceChart />
            </Suspense>
          </div>
          <div>
            <Suspense fallback={<div>Loading inquiries...</div>}>
              <RecentInquiries />
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VendorDirectory;
