import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Upwork AI Bidder MVP",
  description: "Human-in-the-loop Upwork proposal assistant for Syed."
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
