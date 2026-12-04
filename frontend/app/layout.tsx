import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import SiteAmbient from "@/components/SiteAmbient";
import "./globals.css";
import "./voltex-theme.css";
import "./mobile-responsive.css";
import "./mid-responsive.css";
import "./wide-responsive.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-display",
});

export const metadata: Metadata = {
  title: "TripMate AI",
  description:
    "Multi-agent LangGraph travel planner — flights, hotels, and itineraries.",
  icons: { icon: "/tripmate-logo.jpg", apple: "/tripmate-logo.jpg" },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className={inter.className}>
        <SiteAmbient />
        {children}
      </body>
    </html>
  );
}