"use client";

import React from "react";

interface BrandItem {
  name: string;
  render: () => React.ReactNode;
}

const CLIENT_BRANDS: BrandItem[] = [
  {
    name: "Barista",
    render: () => (
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F26522] text-xs font-black text-white shadow-sm">
          B
        </span>
        <div className="leading-none">
          <span className="block font-sans text-lg font-black tracking-tight text-[#F26522]">
            BARISTA
          </span>
          <span className="block text-[8px] font-bold uppercase tracking-[0.22em] text-slate-500">
            Coffee Lanka
          </span>
        </div>
      </div>
    ),
  },
  {
    name: "TV Derana",
    render: () => (
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#0054A6] to-[#00AEEF] text-xs font-black text-white shadow-sm">
          TV
        </span>
        <div className="leading-none">
          <span className="block font-sans text-lg font-extrabold tracking-tight text-[#0054A6]">
            DERANA
          </span>
          <span className="block text-[8px] font-bold uppercase tracking-[0.18em] text-[#F7941D]">
            Television
          </span>
        </div>
      </div>
    ),
  },
  {
    name: "Dialog",
    render: () => (
      <div className="flex items-center gap-1.5">
        <span className="h-3 w-3 rounded-full bg-[#E31837]" />
        <span className="h-3 w-3 -ml-1.5 rounded-full bg-[#FDB913] opacity-90" />
        <span className="ml-1 font-sans text-xl font-black tracking-tight text-[#B5121B]">
          Dialog
        </span>
      </div>
    ),
  },
  {
    name: "Keells",
    render: () => (
      <div className="flex items-center gap-1.5">
        <span className="rounded-md bg-[#48A842] px-2.5 py-1 font-sans text-base font-black tracking-wide text-white shadow-sm">
          KEELLS
        </span>
      </div>
    ),
  },
  {
    name: "Cargills",
    render: () => (
      <div className="flex items-center gap-1.5">
        <span className="font-sans text-xl font-black italic tracking-tight text-[#D71920]">
          Cargills
        </span>
        <span className="rounded bg-[#D71920]/10 px-1.5 py-0.5 text-[9px] font-extrabold uppercase text-[#D71920]">
          Food City
        </span>
      </div>
    ),
  },
  {
    name: "Dilmah",
    render: () => (
      <div className="flex items-center gap-2">
        <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#006838] text-[11px] font-black text-[#006838]">
          D
        </span>
        <span className="font-serif text-xl font-bold tracking-wide text-[#006838]">
          Dilmah
        </span>
      </div>
    ),
  },
  {
    name: "Spa Ceylon",
    render: () => (
      <div className="leading-none text-center">
        <span className="block font-serif text-base font-bold tracking-[0.22em] text-[#8C6D2E]">
          SPA CEYLON
        </span>
        <span className="block mt-0.5 text-[8px] font-semibold uppercase tracking-[0.3em] text-slate-400">
          Luxury Ayurveda
        </span>
      </div>
    ),
  },
  {
    name: "MAS Holdings",
    render: () => (
      <div className="flex items-center gap-2">
        <span className="font-sans text-xl font-black tracking-[0.14em] text-[#1D2B4F]">
          MAS
        </span>
        <span className="h-4 w-[1.5px] bg-slate-300" />
        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
          Holdings
        </span>
      </div>
    ),
  },
];

export function MarqueeStrip() {
  return (
    <section
      aria-label="Trusted Brands"
      className="relative overflow-hidden border-y border-slate-200/80 bg-white py-9"
    >
      <div className="mx-auto max-w-6xl px-4 text-center sm:px-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-slate-400">
          Trusted by Leading Brands We&rsquo;ve Designed For
        </p>
      </div>

      {/* Auto-Scrolling Seamless Brand Marquee with Left/Right Fade Edges */}
      <div className="relative mt-6 overflow-hidden">
        {/* Soft white edge fade gradients */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 bg-gradient-to-r from-white to-transparent dark:from-[#0B1A11] sm:w-32"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 bg-gradient-to-l from-white to-transparent dark:from-[#0B1A11] sm:w-32"
        />

        <div className="group flex w-max animate-marquee items-center gap-6 hover:[animation-play-state:paused]">
          {[...CLIENT_BRANDS, ...CLIENT_BRANDS].map((brand, idx) => (
            <div
              key={`${brand.name}-${idx}`}
              className="flex h-16 min-w-[190px] items-center justify-center rounded-xl border border-slate-100 bg-[#FAFDFB] px-6 shadow-[0_4px_16px_rgba(15,23,42,0.04)] grayscale-[35%] opacity-85 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#118A36]/25 hover:bg-white hover:shadow-[0_10px_24px_rgba(17,138,54,0.1)] hover:grayscale-0 hover:opacity-100"
            >
              {brand.render()}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
