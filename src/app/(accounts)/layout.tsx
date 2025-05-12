import React from "react";
import { Metadata } from "next";
import "../globals.css";

import ClientRootLayout from "../ClientRootLayout";
import { AdminHeader } from "@/components/headers/AdminHeader";
import Sidebar from "@/components/dashboards/Sidebar";
import { ToastProvider } from "@/components/toast-provider";
import HydrationFix from "@/components/HydrationFix";

export const metadata: Metadata = {
  title: "Admin Dashboard | Wedding Vendor Marketplace",
  description: "Manage the wedding vendor marketplace platform",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <ClientRootLayout>
          <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
            <Sidebar role="admin" />
            <div className="flex-1 flex flex-col overflow-hidden">
              <AdminHeader />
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
