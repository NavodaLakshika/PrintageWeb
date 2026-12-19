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

// Applied before paint so the first frame already has the correct theme.
const themeInitScript = `
(function () {
  try {
    var key = "printage-theme";
    var stored = window.localStorage.getItem(key);
    var prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    var isDark = stored ? stored === "dark" : prefersDark;
    var root = document.documentElement;
    root.classList.toggle("dark", isDark);
    root.style.colorScheme = isDark ? "dark" : "light";
  } catch (error) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${syne.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="font-sans antialiased bg-[#F1F5F2] text-slate-900 selection:bg-[#118A36]/20 dark:bg-[#050D08] dark:text-[#E6EFE8]">
        <SmoothScroll />
        <AmbientCursor />
        {children}
        <CookieBanner />
      </body>
    </html>
  );
}

