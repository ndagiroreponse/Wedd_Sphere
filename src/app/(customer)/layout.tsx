import React from "react";
import { Metadata } from "next";
import "../globals.css";
import ClientRootLayout from "../ClientRootLayout";
import { CustomerHeader } from "@/components/headers/CustomerHeader";
import Sidebar from "@/components/dashboards/Sidebar";
import { ToastProvider } from "@/components/toast-provider";
import HydrationFix from "@/components/HydrationFix";

export const metadata: Metadata = {
  title: "Wedding Vendor Marketplace | Find Perfect Wedding Vendors",
  description:
    "Discover and book the best wedding vendors for your special day",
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
          <HydrationFix>
            <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
              <Sidebar role="customer" />
              <div className="flex-1 flex flex-col overflow-hidden">
                <CustomerHeader />
                <main className="flex-1 overflow-y-auto p-4">
                  <ToastProvider>{children}</ToastProvider>
                </main>
              </div>
            </div>
          </HydrationFix>
        </ClientRootLayout>
      </body>
    </html>
  );
}
