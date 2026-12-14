import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getHomePageData } from "@/lib/data";
import { Navbar } from "@/components/sections/Navbar";
import { AllDesignsClient } from "@/components/sections/AllDesignsClient";
import { Footer } from "@/components/sections/Footer";
import { ChatWidget } from "@/components/ui/ChatWidget";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "All Designs | Printage DIGITAL",
  description:
    "Explore the complete Printage DIGITAL design portfolio across branding, print & packaging, 3D motion, and campaigns.",
};

export default async function DesignsPage() {
  const { categories, projects, totalProjects } = await getHomePageData();

  return (
    <main className="min-h-screen bg-[#FAFDFB] text-[#0B2214]">
      <Navbar />

      {/* Page Header */}
      <section className="border-b border-[#118A36]/12 bg-white pb-10 pt-28 sm:pt-32">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-[#EBF7E3] px-3.5 py-1 text-[11px] font-bold tracking-wide text-[#118A36]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#7AC143]" />
                Complete Design Archive
              </div>
              <h1 className="mt-3 font-sans text-4xl font-black tracking-tight text-[#0B2214] sm:text-5xl">
                All Studio{" "}
                <span className="text-[#118A36]">Designs</span>
              </h1>
              <p className="mt-2.5 max-w-2xl text-xs leading-relaxed text-slate-500 sm:text-sm">
                Browse our complete portfolio of brand identities, print
                packaging, 3D renders, and social campaigns. Filter by category,
                search, download, or inspect any work in full view.
              </p>
            </div>

            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-[5px] bg-[#118A36] px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-sm transition hover:bg-[#0B5D24]"
            >
              Start Your Design
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Complete Searchable & Paginated Designs Catalog */}
      <AllDesignsClient
        categories={categories}
        initialProjects={projects}
        initialTotal={totalProjects}
      />

      <Footer />
      <ChatWidget />
    </main>
  );
}

