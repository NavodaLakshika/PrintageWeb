import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Syne } from "next/font/google";
import "./globals.css";
import { SmoothScroll } from "@/components/animations/SmoothScroll";
import { AmbientCursor } from "@/components/animations/AmbientCursor";
import { CookieBanner } from "@/components/ui/CookieBanner";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  weight: ["400", "500", "600", "700", "800"],
});

const syne = Syne({
  subsets: ["latin"],
  variable: "--font-syne",
  weight: ["600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Printage Studio — Vibrant Graphic Design, Branding & Print Craft",
  description:
    "Award-caliber graphic design studio specializing in vibrant brand identities, holographic print & packaging, 3D motion graphics, and high-impact creative campaigns.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${syne.variable}`}>
      <body className="font-sans antialiased bg-[#F1F5F2] text-slate-900 selection:bg-[#118A36]/20">
        <SmoothScroll />
        <AmbientCursor />
        {children}
        <CookieBanner />
      </body>
    </html>
  );
}

