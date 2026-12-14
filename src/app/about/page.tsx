import React from "react";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { Navbar } from "@/components/sections/Navbar";
import { ProcessSection } from "@/components/sections/ProcessSection";
import { Footer } from "@/components/sections/Footer";
import { ChatWidget } from "@/components/ui/ChatWidget";

export const metadata = {
  title: "About Us | Printage DIGITAL",
  description:
    "Discover the story, creative philosophy, and print-to-digital craft behind Printage DIGITAL studio.",
};

const STATS = [
  { value: "10+", label: "Years of Studio Craft" },
  { value: "1,200+", label: "Projects Delivered" },
  { value: "50+", label: "Enterprise Brand Partners" },
  { value: "99.4%", label: "Print Color Accuracy" },
];

const PILLARS = [
  {
    code: "01",
    title: "Brand Identity Architecture",
    description:
      "We build iconic logos, typography systems, and comprehensive brand bibles engineered to stay unmistakable across digital screens and physical packaging.",
  },
  {
    code: "02",
    title: "Tactile Print & Packaging",
    description:
      "From CMYK & Pantone press-ready dielines to metallic foil stamping, embossing, and spot UV finishes, every physical piece is calibrated for shelf dominance.",
  },
  {
    code: "03",
    title: "3D Visualization & Motion",
    description:
      "Photorealistic 3D product renders, kinetic brand reveals, and high-retention commercial reels crafted to stop thumbs and elevate launches.",
  },
  {
    code: "04",
    title: "Dedicated Press-Check Support",
    description:
      "Our studio oversees color calibration, paper stocks, and finishing proofs from initial concept straight through final delivery across our branches.",
  },
];

const TEAM = [
  {
    initials: "NP",
    name: "Navoda Perera",
    role: "Founder & Creative Director",
    focus: "Brand Systems & Art Direction",
  },
  {
    initials: "KS",
    name: "Kasun Silva",
    role: "Head of Print & Packaging",
    focus: "CMYK Calibration & Structural Dielines",
  },
  {
    initials: "DF",
    name: "Dinithi Fernando",
    role: "Lead Motion & 3D Designer",
    focus: "3D Commercials & Kinetic Identity",
  },
  {
    initials: "RJ",
    name: "Ravindu Jayawardena",
    role: "Client Success Director",
    focus: "Enterprise Accounts & Production",
  },
];

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#FAFDFB] text-[#0B2214]">
      <Navbar />

      {/* Page Hero */}
      <section className="relative overflow-hidden border-b border-[#118A36]/12 bg-[#FAFDFB] pb-16 pt-28 sm:pb-20 sm:pt-32">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, rgba(17,138,54,0.12) 1px, transparent 0)",
            backgroundSize: "28px 28px",
          }}
        />

        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#EBF7E3] px-3.5 py-1 text-[11px] font-bold tracking-wide text-[#118A36]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#7AC143]" />
                About Printage DIGITAL
              </div>
              <h1 className="mt-4 font-sans text-4xl font-black leading-[1.12] tracking-tight text-[#0B2214] sm:text-5xl">
                Where Bold Design Meets{" "}
                <span className="relative inline-block border border-dashed border-[#118A36] bg-[#EBF7E3] px-2.5 py-0.5 text-[#118A36]">
                  <span className="absolute -left-[3px] -top-[3px] h-1.5 w-1.5 border border-[#118A36] bg-white" />
                  <span className="absolute -right-[3px] -top-[3px] h-1.5 w-1.5 border border-[#118A36] bg-white" />
                  <span className="absolute -bottom-[3px] -left-[3px] h-1.5 w-1.5 border border-[#118A36] bg-white" />
                  <span className="absolute -bottom-[3px] -right-[3px] h-1.5 w-1.5 border border-[#118A36] bg-white" />
                  Precision Print
                </span>
              </h1>
              <p className="mt-5 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
                Printage DIGITAL is a full-service creative graphic design,
                packaging, and digital production studio. We partner with
                ambitious startups, retail leaders, and media brands to craft
                visual identities that command attention both on screen and in
                hand.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href="/packages"
                  className="inline-flex items-center gap-2 rounded-[5px] bg-[#118A36] px-6 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-[0_8px_20px_rgba(17,138,54,0.25)] transition hover:bg-[#0B5D24]"
                >
                  Explore Packages
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/locations"
                  className="inline-flex items-center gap-2 rounded-[5px] border border-[#118A36]/30 bg-white px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#118A36] transition hover:border-[#118A36] hover:bg-[#EBF7E3]"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  Our Studio Locations
                </Link>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-4 lg:col-span-5">
              {STATS.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-[5px] border border-[#118A36]/20 border-t-[3px] border-t-[#118A36] bg-white p-5 shadow-[0_10px_28px_rgba(11,93,36,0.07)]"
                >
                  <div className="font-sans text-3xl font-black tracking-tight text-[#118A36]">
                    {stat.value}
                  </div>
                  <div className="mt-1 text-xs font-semibold text-slate-600">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Core Studio Pillars */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="border-b border-[#118A36]/12 pb-5">
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#118A36]">
              What Sets Us Apart
            </span>
            <h2 className="mt-2 font-sans text-3xl font-extrabold tracking-tight text-[#0B2214]">
              Built for Brands That Refuse to Blend In
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PILLARS.map((item) => (
              <div
                key={item.code}
                className="flex flex-col justify-between rounded-[5px] border border-[#118A36]/20 bg-[#FAFDFB] p-5 shadow-sm transition hover:-translate-y-1 hover:border-[#118A36]/55 hover:bg-white hover:shadow-md"
              >
                <div>
                  <span className="inline-flex rounded-[5px] bg-gradient-to-r from-[#0B5D24] via-[#118A36] to-[#7AC143] px-2.5 py-1 text-[10px] font-extrabold tracking-widest text-white">
                    {item.code}
                  </span>
                  <h3 className="mt-4 font-sans text-base font-extrabold text-[#0B2214]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Leadership & Creative Team */}
      <section className="border-t border-[#118A36]/10 bg-[#FAFDFB] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-3 border-b border-[#118A36]/12 pb-5 sm:flex-row sm:items-end">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#118A36]">
                Studio Leadership
              </span>
              <h2 className="mt-2 font-sans text-3xl font-extrabold tracking-tight text-[#0B2214]">
                Meet the Creative Minds
              </h2>
            </div>
            <p className="max-w-sm text-xs text-slate-500">
              Designers, print technologists, and 3D specialists united by
              obsessive attention to craft.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {TEAM.map((member) => (
              <div
                key={member.name}
                className="rounded-[5px] border border-[#118A36]/20 bg-white p-5 text-center shadow-sm transition hover:-translate-y-1 hover:border-[#118A36]/50 hover:shadow-md"
              >
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#0B2214] via-[#0D4A20] to-[#118A36] font-sans text-lg font-black text-white shadow-md ring-2 ring-[#EBF7E3]">
                  {member.initials}
                </div>
                <h3 className="mt-4 font-sans text-base font-extrabold text-[#0B2214]">
                  {member.name}
                </h3>
                <p className="mt-0.5 text-[11px] font-bold uppercase tracking-wider text-[#118A36]">
                  {member.role}
                </p>
                <p className="mt-2.5 border-t border-slate-100 pt-2.5 text-xs text-slate-500">
                  {member.focus}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Studio Process */}
      <ProcessSection />

      {/* Bottom CTA Banner */}
      <section className="bg-white py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-6 rounded-[8px] bg-gradient-to-r from-[#0B5D24] via-[#118A36] to-[#0D722B] p-8 text-white shadow-xl sm:flex-row sm:items-center sm:p-10">
            <div>
              <h2 className="font-sans text-2xl font-black sm:text-3xl">
                Ready to elevate your brand with Printage?
              </h2>
              <p className="mt-2 max-w-xl text-xs text-emerald-100 sm:text-sm">
                Start a conversation with our creative directors or explore our
                transparent studio packages.
              </p>
            </div>
            <Link
              href="/contact"
              className="inline-flex shrink-0 items-center gap-2 rounded-[5px] bg-white px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-[#118A36] shadow-md transition hover:bg-[#EBF7E3]"
            >
              Contact Studio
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

