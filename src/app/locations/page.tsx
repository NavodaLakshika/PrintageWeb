import React from "react";
import { Navbar } from "@/components/sections/Navbar";
import { LocationsClient } from "@/components/sections/LocationsClient";
import { Footer } from "@/components/sections/Footer";
import { ChatWidget } from "@/components/ui/ChatWidget";

export const metadata = {
  title: "Locations | Printage DIGITAL",
  description:
    "Visit Printage DIGITAL studios and print production branches in Colombo, Kandy, Galle, and Negombo.",
};

export default function LocationsPage() {
  return (
    <main className="min-h-screen bg-[#FAFDFB] text-[#0B2214]">
      <Navbar />

      {/* Crisp Printage Locations Page Header */}
      <section className="border-b border-[#118A36]/12 bg-white pb-10 pt-28 sm:pt-32">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#EBF7E3] px-3.5 py-1 text-[11px] font-bold tracking-wide text-[#118A36]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#7AC143]" />
            Studio &amp; Print Network
          </div>
          <h1 className="mt-3 font-sans text-4xl font-black tracking-tight text-[#0B2214] sm:text-5xl">
            Our{" "}
            <span className="relative inline-block border border-dashed border-[#118A36] bg-[#EBF7E3] px-2.5 py-0.5 text-[#118A36]">
              <span className="absolute -left-[3px] -top-[3px] h-1.5 w-1.5 border border-[#118A36] bg-white" />
              <span className="absolute -right-[3px] -top-[3px] h-1.5 w-1.5 border border-[#118A36] bg-white" />
              <span className="absolute -bottom-[3px] -left-[3px] h-1.5 w-1.5 border border-[#118A36] bg-white" />
              <span className="absolute -bottom-[3px] -right-[3px] h-1.5 w-1.5 border border-[#118A36] bg-white" />
              Locations
            </span>
          </h1>
          <p className="mt-3 max-w-2xl text-xs leading-relaxed text-slate-500 sm:text-sm">
            Drop by any of our creative design studios or print production
            branches for paper samples, press checks, packaging consultations,
            and express print pickup.
          </p>
        </div>
      </section>

      <LocationsClient />

      <Footer />
      <ChatWidget />
    </main>
  );
}

