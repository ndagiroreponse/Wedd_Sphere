import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./auth.css";
import { ToastProvider } from "@/components/toast-provider";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Wedding Vendor Marketplace | Authentication",
  description: "Join our marketplace to find the perfect wedding vendors",
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50  overflow-hidden">
          <ToastProvider>{children}</ToastProvider>
        </div>
      </body>
    </html>
  );
}
