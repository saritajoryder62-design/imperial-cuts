import type { Metadata, Viewport } from "next";
import { Inter, Mr_Dafoe, Oswald } from "next/font/google";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const oswald = Oswald({
  variable: "--font-oswald",
  subsets: ["latin", "latin-ext"],
  weight: ["500", "600", "700"],
});

// latin-ext carries the macrons in te reo Māori words such as "whānau".
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
});

const mrDafoe = Mr_Dafoe({
  variable: "--font-mr-dafoe",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  // Turns relative URLs (canonical, Open Graph images) into full ones.
  metadataBase: new URL(siteUrl),
  title: {
    default: "Imperial Barbers Te Puke | Barber Shop",
    template: "%s | Imperial Barbers Te Puke",
  },
  description: "Sharp cuts, clean fades and proper beard work in Te Puke. Book online, pay in shop.",
  // Google Search Console ownership check. Keep it, or the site loses verification.
  verification: {
    google: "OfPLWIJC1yG5zcdWZaUS4LZCE74EnvVjzJ9wYnu32Jc",
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-NZ"
      data-scroll-behavior="smooth"
      className={`${oswald.variable} ${inter.variable} ${mrDafoe.variable}`}
    >
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
