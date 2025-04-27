import React from "react";
import { Metadata } from "next";
import "../globals.css";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import { ToastProvider } from "@/components/toast-provider";

export const metadata: Metadata = {
  title: "Wedding Vendor Marketplace",
  description: "Connect with the best wedding vendors for your special day",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Header />
        <main>
          <ToastProvider>{children}</ToastProvider>
        </main>
        <Footer />
      </body>
    </html>
  );
}
