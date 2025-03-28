import React from "react";
import { Metadata } from "next";
import "../globals.css";

export const metadata: Metadata = {
  title: "WEDDING VENDOR MARKETPLACE - Dashboard",
  description: "",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="h-screen w-screen overflow-hidden">
        <div className="h-full overflow-auto">{children}</div>
      </body>
    </html>
  );
}
