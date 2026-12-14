"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Search, ArrowUpRight, X, Loader2 } from "lucide-react";
import type { ServiceDTO } from "@/lib/data";
import { DEMO_SERVICES } from "@/lib/demo-data";
import { Reveal } from "@/components/animations/Reveal";

interface ServicesSectionProps {
  services: ServiceDTO[];
  totalServices: number;
}

const PAGE_SIZE = 8;

/**
 * Generates a mathematically smooth 10-lobe scalloped wavy seal SVG path
 * matching the signature circular price badge style.
 */
function buildScallopPath(
  cx = 64,
  cy = 64,
  baseR = 52,
  amp = 4.6,
  lobes = 10,
  steps = 120
): string {
  const pts: string[] = [];
  for (let i = 0; i < steps; i++) {
    const theta = (i / steps) * Math.PI * 2;
    const r = baseR + amp * Math.cos(lobes * theta);
    const x = (cx + r * Math.cos(theta)).toFixed(2);
    const y = (cy + r * Math.sin(theta)).toFixed(2);
    pts.push(`${i === 0 ? "M" : "L"}${x},${y}`);
  }
  return `${pts.join(" ")} Z`;
}

const SCALLOP_SEAL_PATH = buildScallopPath();

export function ServicesSection({
  services: initialServices,
  totalServices: initialTotal,
}: ServicesSectionProps) {
  const fallbackServices = initialServices.length > 0 ? initialServices : DEMO_SERVICES;
  const [items, setItems] = useState<ServiceDTO[]>(fallbackServices);
  const [total, setTotal] = useState<number>(initialTotal || fallbackServices.length);
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(
    Math.max(1, Math.ceil((initialTotal || fallbackServices.length) / PAGE_SIZE))
  );
  const [searchInput, setSearchInput] = useState<string>("");
  const [activeSearch, setActiveSearch] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const isFirstRender = useRef(true);

  const fetchPackages = useCallback(async (nextPage: number, query: string) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(nextPage),
        limit: String(PAGE_SIZE),
      });
      if (query.trim()) {
        params.set("search", query.trim());
      }
      const res = await fetch(`/api/services?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        const list = data.services || [];
        if (list.length === 0 && !query.trim()) {
          setItems(DEMO_SERVICES);
          setTotal(DEMO_SERVICES.length);
          setPage(1);
          setTotalPages(Math.max(1, Math.ceil(DEMO_SERVICES.length / PAGE_SIZE)));
        } else {
          setItems(list);
          setTotal(Number(data.total ?? list.length));
          setPage(Number(data.page ?? nextPage));
          setTotalPages(Number(data.totalPages ?? 1));
        }
      }
    } catch {
      // keep existing items on transient network error
    } finally {
      setLoading(false);
    }
  }, []);

  // Debounced live search
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const timer = setTimeout(() => {
      setActiveSearch(searchInput);
      fetchPackages(1, searchInput);
    }, 320);
    return () => clearTimeout(timer);
  }, [searchInput, fetchPackages]);

  const handlePageChange = (nextPage: number) => {
    if (nextPage < 1 || nextPage > totalPages || nextPage === page) return;
    fetchPackages(nextPage, activeSearch);
  };

  // Build compact smart page numbers for 1,000+ packages
  const getVisiblePages = (): (number | "dots")[] => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages: (number | "dots")[] = [1];
    if (page > 3) pages.push("dots");
    const start = Math.max(2, page - 1);
    const end = Math.min(totalPages - 1, page + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    if (page < totalPages - 2) pages.push("dots");
    pages.push(totalPages);
    return pages;
  };

  return (
    <section
      id="services"
      className="relative w-full overflow-hidden border-y border-slate-200/70 bg-[#F8FAFC] py-16 sm:py-20"
    >
      {/* HERO-MATCHING CONTAINER WIDTH (max-w-6xl) */}
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        {/* Top Header + Search + Live Counter Bar */}
        <Reveal>
          <div className="flex flex-col gap-5 border-b border-slate-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-slate-200/70 px-3.5 py-1 text-[11px] font-bold tracking-wide text-[#1D2B4F]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#118A36]" />
                Studio Packages
                <span className="ml-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-extrabold text-[#118A36] shadow-sm">
                  {total.toLocaleString()} {total === 1 ? "Package" : "Packages"}
                </span>
              </div>
              <h2 className="mt-3 font-sans text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl">
                High-Impact Design,{" "}
                <span className="text-[#118A36]">Zero Compromise</span>
              </h2>
              <p className="mt-2 max-w-xl text-xs leading-relaxed text-slate-500 sm:text-sm">
                Transparent studio packages engineered for ambitious startups,
                retail brands, and global launches.
              </p>
            </div>

            {/* Right Controls: Live Search Only (No Arrows) */}
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <div className="relative w-full sm:w-80">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search packages, features, or price..."
                  className="w-full rounded-[5px] border border-slate-200 bg-white py-2.5 pl-10 pr-9 text-xs font-medium text-[#0F172A] shadow-sm transition placeholder:text-slate-400 focus:border-[#1D2B4F] focus:outline-none focus:ring-2 focus:ring-[#1D2B4F]/10 sm:text-sm"
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={() => setSearchInput("")}
                    aria-label="Clear package search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </Reveal>

        {/* FULL-WIDTH PACKAGE CARDS GRID (Reference Style: Top Overlapping Pill + Bullets + Bottom Scalloped Price Seal) */}
        <div className="relative mt-14 min-h-[340px]">
          {loading && (
            <div className="absolute inset-0 z-20 flex items-center justify-center rounded-2xl bg-[#FAFDFB]/70 backdrop-blur-[2px]">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#118A36]/20 bg-white px-4 py-2 text-xs font-bold text-[#118A36] shadow-md">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading packages...
              </div>
            </div>
          )}

          {items.length === 0 ? (
            <div className="rounded-2xl border border-[#118A36]/15 bg-white p-12 text-center shadow-sm">
              <p className="text-sm font-semibold text-slate-600">
                {activeSearch
                  ? `No studio packages matched "${activeSearch}".`
                  : "No studio packages added yet. Add packages from the Admin Panel."}
              </p>
              {activeSearch && (
                <button
                  type="button"
                  onClick={() => setSearchInput("")}
                  className="mt-4 inline-flex items-center rounded-full bg-[#118A36] px-4 py-2 text-xs font-bold text-white hover:bg-[#0D722B]"
                >
                  Show All Packages
                </button>
              )}
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={`${page}-${activeSearch}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="flex flex-wrap justify-center gap-x-5 gap-y-14 pb-10"
              >
                {items.map((service, idx) => {
                  const gradientId = `printage-seal-${service.id}-${idx}`;
                  return (
                    <motion.div
                      key={service.id}
                      initial={{ opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{ duration: 0.35, delay: (idx % 4) * 0.05 }}
                      whileHover={{ y: -5 }}
                      className="group relative flex w-full flex-col justify-between rounded-[5px] border border-slate-200 bg-white px-4 pb-14 pt-7 shadow-[0_10px_28px_rgba(15,23,42,0.06)] transition-all duration-300 hover:border-[#1D2B4F]/40 hover:shadow-[0_18px_40px_rgba(15,23,42,0.11)] sm:w-[255px]"
                    >
                      {/* 1. OVERLAPPING TOP HEADER PILL / TAB (Printage Navy for Executive Balance) */}
                      <div className="absolute -top-3.5 left-1/2 z-10 w-[86%] max-w-[220px] -translate-x-1/2">
                        <div className="flex items-center justify-center rounded-[5px] bg-[#1D2B4F] px-3 py-1.5 text-center shadow-[0_6px_16px_rgba(29,43,79,0.22)] ring-2 ring-white transition-colors duration-300 group-hover:bg-[#118A36]">
                          <h3 className="truncate font-sans text-[10.5px] font-extrabold uppercase tracking-[0.07em] text-white">
                            {service.title}
                          </h3>
                        </div>
                      </div>

                      {/* 2. CARD BODY: Compact Subtitle, Description & Crisp Triangular Bullet Features */}
                      <div className="relative z-10 flex-1">
                        <p className="truncate text-center text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                          {service.subtitle}
                        </p>
                        <p className="mt-1 line-clamp-2 text-center text-[11px] leading-snug text-slate-500">
                          {service.description}
                        </p>

                        <div className="my-2.5 h-px w-full bg-slate-100" />

                        <ul className="space-y-1.5">
                          {service.features.map((feat, fIdx) => (
                            <li
                              key={`${service.id}-feat-${fIdx}`}
                              className="flex items-start gap-2 text-[11.5px] font-medium leading-snug text-slate-700"
                            >
                              {/* Crisp Reference-Style Triangular Bullet (▸) */}
                              <svg
                                viewBox="0 0 10 10"
                                className="mt-1 h-2 w-2 shrink-0 fill-[#118A36] transition-transform duration-200 group-hover:translate-x-0.5"
                                aria-hidden="true"
                              >
                                <polygon points="2,1 9,5 2,9" />
                              </svg>
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Subtle Book Action Above the Seal */}
                      <div className="relative z-10 mt-3.5 flex justify-center">
                        <Link
                          href="/contact"
                          className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3.5 py-1 text-[10.5px] font-bold text-[#1D2B4F] transition-all duration-200 hover:bg-[#118A36] hover:text-white"
                        >
                          Book Package
                          <ArrowUpRight className="h-3 w-3" />
                        </Link>
                      </div>

                      {/* 3. PROTRUDING BOTTOM SCALLOPED / WAVY GREEN PRICE SEAL BADGE (Compact) */}
                      <Link
                        href="/contact"
                        aria-label={`Book ${service.title} starting from ${service.priceFrom}`}
                        className="absolute -bottom-11 left-1/2 z-10 flex h-[98px] w-[98px] -translate-x-1/2 items-center justify-center transition-transform duration-300 group-hover:scale-105"
                      >
                        <svg
                          viewBox="0 0 128 128"
                          className="h-full w-full drop-shadow-[0_10px_18px_rgba(11,93,36,0.3)]"
                          aria-hidden="true"
                        >
                          <defs>
                            <linearGradient
                              id={gradientId}
                              x1="0%"
                              y1="0%"
                              x2="100%"
                              y2="100%"
                            >
                              <stop offset="0%" stopColor="#7AC143" />
                              <stop offset="52%" stopColor="#118A36" />
                              <stop offset="100%" stopColor="#0B5D24" />
                            </linearGradient>
                          </defs>
                          <path
                            d={SCALLOP_SEAL_PATH}
                            fill={`url(#${gradientId})`}
                            stroke="#FFFFFF"
                            strokeWidth="2.8"
                          />
                        </svg>

                        {/* Price & Turnaround Centered Inside Seal */}
                        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-2 text-center text-white">
                          <span className="font-sans text-[17px] font-black leading-none tracking-tight drop-shadow-sm">
                            {service.priceFrom}
                          </span>
                          <span className="mt-1 max-w-[74px] truncate rounded-full bg-white/15 px-1.5 py-0.5 text-[8.5px] font-bold tracking-wide text-[#EBF7E3]">
                            {service.turnaround}
                          </span>
                        </div>
                      </Link>
                    </motion.div>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          )}
        </div>

        {/* Bottom Number-Only Pagination Bar (No Arrows) */}
        {items.length > 0 && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6">
            <p className="text-xs font-semibold text-slate-500">
              Showing{" "}
              <span className="font-bold text-[#0F172A]">
                {(page - 1) * PAGE_SIZE + 1}–
                {Math.min(page * PAGE_SIZE, total)}
              </span>{" "}
              of{" "}
              <span className="font-bold text-[#1D2B4F]">
                {total.toLocaleString()}
              </span>{" "}
              studio packages
            </p>

            <div className="flex flex-wrap items-center gap-1.5">
              {getVisiblePages().map((entry, i) =>
                entry === "dots" ? (
                  <span
                    key={`dots-${i}`}
                    className="px-2 text-xs font-bold text-slate-400"
                  >
                    ...
                  </span>
                ) : (
                  <button
                    key={entry}
                    type="button"
                    onClick={() => handlePageChange(entry)}
                    disabled={loading}
                    className={`min-w-[34px] rounded-[5px] px-3 py-1.5 text-xs font-bold transition ${
                      entry === page
                        ? "bg-[#1D2B4F] text-white shadow-sm"
                        : "border border-slate-200 bg-white text-slate-700 hover:border-[#1D2B4F] hover:text-[#1D2B4F]"
                    }`}
                  >
                    {entry}
                  </button>
                )
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
