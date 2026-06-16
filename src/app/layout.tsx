import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LogiTrack",
  description: "Real-time delivery shipment dashboard"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
