"use client";

import React, { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play,
  ArrowDown,
  ArrowUpRight,
} from "lucide-react";
import { MagneticButton } from "@/components/animations/MagneticButton";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { HangingStatusSign } from "@/components/ui/HangingStatusSign";
import type { ProjectDTO, ServiceDTO } from "@/lib/data";

const ROTATING_WORDS = [
  "Your Brand",
  "Your Style",
  "Your Vision",
  "Your Print",
];

interface HeroSectionProps {
  projects?: ProjectDTO[];
  services?: ServiceDTO[];
}

export function HeroSection({ projects = [], services = [] }: HeroSectionProps) {
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const [wordIdx, setWordIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setWordIdx((prev) => (prev + 1) % ROTATING_WORDS.length);
    }, 2800);
    return () => clearInterval(timer);
  }, []);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const items: { title: string; subtitle: string; type: string; href: string }[] = [];

    projects.forEach((p) => {
      if (
        p.title.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.category.name.toLowerCase().includes(q) ||
        p.client.toLowerCase().includes(q)
      ) {
        items.push({
          title: p.title,
          subtitle: p.category.name,
          type: "Work",
          href: "#portfolio",
        });
      }
    });

    services.forEach((s) => {
      if (
        s.title.toLowerCase().includes(q) ||
        s.subtitle.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q)
      ) {
        items.push({
          title: s.title,
          subtitle: `From ${s.priceFrom} • ${s.turnaround}`,
          type: "Service",
          href: "#services",
        });
      }
    });

    if ("video".includes(q) || "reel".includes(q) || "3d".includes(q) || "motion".includes(q)) {
      items.push({
        title: "3D & Video Motion Reels",
        subtitle: "Watch our 4K commercials & brand films",
        type: "Videos",
        href: "#videos",
      });
    }

    return items.slice(0, 5);
  }, [query, projects, services]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetHref =
      searchResults[0]?.href ||
      (query.toLowerCase().includes("video") ? "#videos" : "#portfolio");
    const el = document.querySelector(targetHref);
    el?.scrollIntoView({ behavior: "smooth" });
    setFocused(false);
  };

  return (
    <section className="relative overflow-hidden bg-[#FAFDFB] pt-28 pb-12 sm:pt-32 sm:pb-16">
      {/* Hanging Studio Door Signboard (Top-Left Corner below Navbar) */}
      <HangingStatusSign />
      <div className="relative z-20 mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* LEFT COLUMN — Clean, Balanced Editorial Typography */}
          <div className="lg:col-span-6">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="mb-5 inline-flex items-center gap-2 rounded-full bg-[#EBF7E3] px-4 py-1.5 text-xs font-bold tracking-wide text-[#118A36]"
            >
              <span className="h-2 w-2 rounded-full bg-[#7AC143]" />
              Creative Graphic Design Studio
            </motion.div>

            <h1 className="font-sans text-4xl font-extrabold leading-[1.18] tracking-tight text-[#0B2214] sm:text-5xl lg:text-[52px]">
              {/* Masked Line 1 Reveal */}
              <span className="block overflow-hidden pb-0.5">
                <motion.span
                  initial={{ y: "100%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{ duration: 0.65, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
                  className="block"
                >
                  Best Design And
                </motion.span>
              </span>

              {/* Line 2 — Fixed-Size Non-Jumping Selection Box (Zero Height/Width Shift!) */}
              <span className="mt-1 flex flex-nowrap items-center gap-x-2.5">
                <span className="inline-block shrink-0 overflow-hidden pb-0.5">
                  <motion.span
                    initial={{ y: "100%", opacity: 0 }}
                    animate={{ y: "0%", opacity: 1 }}
                    transition={{ duration: 0.65, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
                    className="inline-block"
                  >
                    Grow
                  </motion.span>
                </span>

                <span className="relative inline-flex h-[1.28em] w-[235px] shrink-0 items-center justify-center border-[1.5px] border-dashed border-[#118A36] bg-[#EBF7E3] px-3 text-[#118A36] sm:w-[305px] lg:w-[320px]">
                  {/* 4 Corner Anchor Handles */}
                  <span className="absolute -left-[4px] -top-[4px] h-2 w-2 border border-[#118A36] bg-white" />
                  <span className="absolute -right-[4px] -top-[4px] h-2 w-2 border border-[#118A36] bg-white" />
                  <span className="absolute -bottom-[4px] -left-[4px] h-2 w-2 border border-[#118A36] bg-white" />
                  <span className="absolute -bottom-[4px] -right-[4px] h-2 w-2 border border-[#118A36] bg-white" />

                  <span className="relative flex h-full w-full items-center justify-center overflow-hidden">
                    <AnimatePresence initial={false}>
                      <motion.span
                        key={ROTATING_WORDS[wordIdx]}
                        initial={{ y: "75%", opacity: 0 }}
                        animate={{ y: "0%", opacity: 1 }}
                        exit={{ y: "-75%", opacity: 0 }}
                        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute inset-0 flex items-center justify-center whitespace-nowrap"
                      >
                        {ROTATING_WORDS[wordIdx]}
                      </motion.span>
                    </AnimatePresence>
                  </span>
                </span>
              </span>

              {/* Masked Line 3 Reveal (with bottom padding so 'g' never clips) */}
              <span className="mt-1 block overflow-hidden pb-2">
                <motion.span
                  initial={{ y: "100%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{ duration: 0.65, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="block"
                >
                  Stronger Than Ever
                </motion.span>
              </span>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.16 }}
              className="mt-6 max-w-md text-base leading-relaxed text-slate-600"
            >
              Printage crafts bold brand identities, precision packaging, 3D motion, and
              press-ready print visuals designed to elevate your business.
            </motion.p>

            {/* Clean Pill CTA + Play Button */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.24 }}
              className="mt-8 flex flex-wrap items-center gap-5"
            >
              <MagneticButton
                href="#contact"
                className="rounded-full bg-[#118A36] px-7 py-3.5 text-sm font-bold text-white shadow-[0_12px_28px_rgba(17,138,54,0.28)] transition hover:bg-[#0D722B]"
              >
                Start A Project
              </MagneticButton>

              <a
                href="#portfolio"
                className="group inline-flex items-center gap-3 text-sm font-bold text-[#0B2214] transition hover:text-[#118A36]"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-[0_6px_20px_rgba(11,93,36,0.12)] ring-1 ring-slate-200 transition group-hover:scale-105 group-hover:bg-[#118A36] group-hover:text-white group-hover:ring-[#118A36]">
                  <Play className="ml-0.5 h-4 w-4 fill-current" />
                </span>
                Explore Work
              </a>
            </motion.div>

            {/* Minimal Scroll Down */}
            <motion.a
              href="#portfolio"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.42 }}
              className="mt-10 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-400 transition hover:text-[#118A36]"
            >
              <span>Scroll Down</span>
              <motion.span
                animate={{ y: [0, 4, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
              >
                <ArrowDown className="h-3.5 w-3.5 text-[#118A36]" />
              </motion.span>
            </motion.a>
          </div>

          {/* RIGHT COLUMN — HD Portrait Woven Through Overlapping Printage Cutout Frames */}
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.75, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex items-end justify-center lg:col-span-6"
          >
            <div className="relative flex h-[450px] w-full max-w-[440px] items-end justify-center sm:h-[500px]">
              {/* Subtle Clean Dot Accents (Top-Right) */}
              <div
                aria-hidden
                className="pointer-events-none absolute right-2 top-6 grid grid-cols-3 gap-6 opacity-40"
              >
                <span className="h-3.5 w-3.5 rounded-full bg-slate-300" />
                <span className="h-3.5 w-3.5 rounded-full bg-slate-300" />
                <span className="h-3.5 w-3.5 rounded-full bg-slate-300" />
                <span className="h-6 w-6 rounded-full bg-slate-300/80" />
                <span className="h-6 w-6 rounded-full bg-slate-300/80" />
                <span className="h-6 w-6 rounded-full bg-slate-300/80" />
              </div>

              {/* Interactive Layered Graphic Composition — Exact Inverted-L Flowing Curve Cutout */}
              <motion.svg
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                viewBox="0 0 440 500"
                className="relative z-10 h-full w-full overflow-visible"
                role="img"
                aria-label="Printage Creative Director"
              >
                <defs>
                  {/* Full seamless clip: zero gap around the bend; only bottom corners are rounded */}
                  <clipPath id="heroPortraitMask">
                    <rect x="0" y="0" width="440" height="390" />
                    <rect x="34" y="250" width="197" height="232" rx="62" />
                    <rect x="231" y="292" width="185" height="190" rx="60" />
                  </clipPath>
                </defs>

                {/* 1. TOP-RIGHT VIBRANT LIME SQUIRCLE (tightly spaced above the slim curve) */}
                <rect
                  x="210"
                  y="116"
                  width="206"
                  height="170"
                  rx="60"
                  fill="#7AC143"
                />

                {/* 2. BOTTOM-LEFT SOFT MINT SQUIRCLE */}
                <rect
                  x="34"
                  y="272"
                  width="191"
                  height="210"
                  rx="62"
                  fill="#D8F3DC"
                  className="hero-mint-block"
                />

                {/* 3. BOTTOM-RIGHT PRINTAGE EMERALD SQUIRCLE (tightly tucked inside the slim curve) */}
                <rect
                  x="237"
                  y="298"
                  width="179"
                  height="184"
                  rx="58"
                  fill="#118A36"
                />

                {/* 4. TRANSPARENT HD PORTRAIT CLIPPED SEAMLESSLY */}
                <image
                  href="/hero-creative.png"
                  x="56"
                  y="18"
                  width="326"
                  height="466"
                  preserveAspectRatio="xMidYMax meet"
                  clipPath="url(#heroPortraitMask)"
                />

                {/* 5. SLIM, RAZOR-SMOOTH INVERTED-L WHITE CURVE GAP */}
                <path
                  d="M 432,292 H 295 Q 231,292 231,356 V 494"
                  fill="none"
                  stroke="#FAFDFB"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="hero-curve-gap"
                />
              </motion.svg>

              {/* Clean Minimal Brand Trust Pill */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="absolute -bottom-3 right-6 z-20 flex items-center gap-3 rounded-xl bg-white px-4 py-2.5 shadow-[0_14px_35px_rgba(11,93,36,0.16)] ring-1 ring-slate-100"
              >
                <BrandLogo size="sm" asLink={false} className="h-7" />
                <span className="rounded-full bg-[#EBF7E3] px-2.5 py-0.5 text-[11px] font-bold text-[#118A36]">
                  180+ Brands
                </span>
              </motion.div>
            </div>
          </motion.div>
        </div>

        {/* CENTERED WIDE HERO SEARCH BAR (5px Radius — Above Trusted Brands Strip) */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.35 }}
          className="relative mx-auto mt-14 max-w-3xl"
        >
          <form
            onSubmit={handleSearchSubmit}
            className="flex items-center overflow-hidden rounded-[5px] border border-slate-200 bg-white p-1.5 shadow-[0_12px_32px_rgba(11,93,36,0.1)] transition focus-within:border-[#118A36] focus-within:ring-2 focus-within:ring-[#118A36]/15"
          >
            <input
              type="text"
              value={query}
              onFocus={() => setFocused(true)}
              onBlur={() => setTimeout(() => setFocused(false), 180)}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search logos, packaging, 3D videos, services..."
              className="w-full bg-transparent px-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
            />
            <button
              type="submit"
              className="shrink-0 rounded-[5px] bg-[#118A36] px-7 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#0D722B]"
            >
              Search
            </button>
          </form>

          {/* Live Instant Search Dropdown */}
          <AnimatePresence>
            {focused && query.trim().length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.18 }}
                className="absolute left-0 right-0 top-full z-40 mt-2 overflow-hidden rounded-[5px] border border-slate-200 bg-white p-2 shadow-[0_20px_50px_rgba(11,34,20,0.16)]"
              >
                {searchResults.length > 0 ? (
                  searchResults.map((item) => (
                    <a
                      key={`${item.type}-${item.title}`}
                      href={item.href}
                      onClick={() => setFocused(false)}
                      className="flex items-center justify-between rounded-[5px] px-3.5 py-2.5 transition hover:bg-[#F1F5F2]"
                    >
                      <div>
                        <div className="text-xs font-bold text-slate-900">
                          {item.title}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {item.subtitle}
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-[5px] bg-[#EBF7E3] px-2.5 py-0.5 text-[10px] font-bold text-[#118A36]">
                        {item.type}
                        <ArrowUpRight className="h-3 w-3" />
                      </span>
                    </a>
                  ))
                ) : (
                  <div className="px-3.5 py-3 text-xs text-slate-500">
                    No direct match for &ldquo;{query}&rdquo;.{" "}
                    <a
                      href="#contact"
                      className="font-bold text-[#118A36] underline"
                    >
                      Request a custom quote
                    </a>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
