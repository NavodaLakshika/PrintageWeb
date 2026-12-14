import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getHomePageData } from "@/lib/data";
import { Navbar } from "@/components/sections/Navbar";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { Footer } from "@/components/sections/Footer";
import { ChatWidget } from "@/components/ui/ChatWidget";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Packages | Printage DIGITAL",
  description:
    "Browse all Printage DIGITAL graphic design, branding, packaging, and 3D motion packages with transparent pricing.",
};

export default async function PackagesPage() {
  const { services, totalServices } = await getHomePageData();

  return (
    <main className="min-h-screen bg-[#FAFDFB] text-[#0B2214]">
      <Navbar />

      {/* Top Spacer & Intro Banner */}
      <section className="border-b border-[#118A36]/12 bg-white pb-10 pt-28 sm:pt-32">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-[#EBF7E3] px-3.5 py-1 text-[11px] font-bold tracking-wide text-[#118A36]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#7AC143]" />
                All Printage DIGITAL Packages
              </div>
              <h1 className="mt-3 font-sans text-4xl font-black tracking-tight text-[#0B2214] sm:text-5xl">
                Design &amp; Print{" "}
                <span className="text-[#118A36]">Packages</span>
              </h1>
              <p className="mt-2.5 max-w-2xl text-xs leading-relaxed text-slate-500 sm:text-sm">
                Explore our complete live catalog of branding, packaging, social
                media, and motion packages. Search by feature, price, or
                deliverable.
              </p>
            </div>

            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-[5px] bg-[#118A36] px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-sm transition hover:bg-[#0B5D24]"
            >
              Request Custom Quote
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Live MySQL-Backed Paginated Packages Catalog (Supports 1,000+ Packages) */}
      <ServicesSection services={services} totalServices={totalServices} />

      {/* Enterprise Custom Package Strip */}
      <section className="bg-white py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-6 rounded-[8px] border border-[#118A36]/20 bg-[#FAFDFB] p-8 sm:flex-row sm:items-center">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#118A36]">
                Custom Retainers &amp; Bulk Print
              </span>
              <h2 className="mt-1.5 font-sans text-2xl font-extrabold text-[#0B2214]">
                Need a tailored package for your business?
              </h2>
              <p className="mt-1.5 max-w-xl text-xs text-slate-600 sm:text-sm">
                Combine brand identity, monthly social reels, and high-volume
                offset packaging print into one dedicated studio retainer.
              </p>
            </div>
            <Link
              href="/contact"
              className="inline-flex shrink-0 items-center gap-2 rounded-[5px] bg-[#118A36] px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-white transition hover:bg-[#0B5D24]"
            >
              Talk to Our Team
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <Footer />
      <ChatWidget />
    </main>
  );
}

