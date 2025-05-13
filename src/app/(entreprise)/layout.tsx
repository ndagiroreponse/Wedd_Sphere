import React from "react";
import { Metadata } from "next";
import "../globals.css";
import ClientRootLayout from "../ClientRootLayout";
import { VendorHeader } from "@/components/headers/VendorHeader";
import Sidebar from "@/components/dashboards/Sidebar";
import { ToastProvider } from "@/components/toast-provider";
import HydrationFix from "@/components/HydrationFix";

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
