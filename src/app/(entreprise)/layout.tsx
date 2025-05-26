import React from "react";
import dynamic from "next/dynamic";
import { Metadata } from "next";
import "../globals.css";
import ClientRootLayout from "../ClientRootLayout";
import { VendorHeader } from "@/components/headers/VendorHeader";
import { ToastProvider } from "@/components/toast-provider";
import HydrationFix from "@/components/HydrationFix";

const Sidebar = dynamic(() => import("@/components/dashboards/Sidebar"), {
  loading: () => (
    <aside className="h-screen bg-white dark:bg-gray-800 shadow-md w-64">
      <div className="flex flex-col h-full">
        {/* Loading skeleton */}
        <div className="p-4">
          <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
        </div>
        <nav className="flex-1 overflow-y-auto p-2 space-y-2">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="h-10 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse"
            />
          ))}
        </nav>
      </div>
    </aside>
  ),
});

export const metadata: Metadata = {
  title: "Vendor Dashboard | Wedding Vendor Marketplace",
  description: "Manage your wedding services and bookings",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className="h-screen w-screen overflow-hidden"
        suppressHydrationWarning
      >
        <ClientRootLayout>
          <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
            <Sidebar role="vendor" />
            <div className="flex-1 flex flex-col overflow-hidden">
              <VendorHeader />
              <main className="flex-1 overflow-y-auto p-4">
                <ToastProvider>
                  <HydrationFix>{children}</HydrationFix>
                </ToastProvider>
              </main>
            </div>
          </div>
        </ClientRootLayout>
      </body>
    </html>
  );
}
