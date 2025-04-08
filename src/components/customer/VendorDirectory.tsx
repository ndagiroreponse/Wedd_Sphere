"use client";

import React from "react";
import VendorStats from "@/components/dashboards/vendor/VendorStats";
import { BookingCalendar } from "@/components/dashboards/vendor/BookingCalendar";
import RecentInquiries from "@/components/dashboards/vendor/RecentInquiries";
import PerformanceChart from "@/components/dashboards/vendor/PerformanceChart";

const VendorDirectory = () => {
  return (
    <div className="space-y-6">
      <BookingCalendar
        vendorId="123"
        onDateSelect={(selectedDate) => {
          console.log("Date selected:", selectedDate);
        }}
      />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <VendorStats />
        </div>
        <div>
          <RecentInquiries />
        </div>
      </div>

      <PerformanceChart />
    </div>
  );
};

export default VendorDirectory;
