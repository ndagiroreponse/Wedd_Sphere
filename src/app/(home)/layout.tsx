import React from "react";
import { Metadata } from "next";
import "../globals.css";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import { ToastProvider } from "@/components/toast-provider";
import ClientOnly from "@/components/ClientOnly";
import ClientRootLayout from "../ClientRootLayout";
import WhatsAppButton from "@/components/WhatsAppButton";

export const metadata: Metadata = {
  title: "Wedding Sphere",
  description: "Connect with the best wedding vendors for your special day",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <ClientRootLayout>
          <ClientOnly>
            <Header />
            <main>
              <ToastProvider>{children}</ToastProvider>
            </main>
            <Footer />
            <WhatsAppButton />
          </ClientOnly>
        </ClientRootLayout>
      </body>
    </html>
  );
}
