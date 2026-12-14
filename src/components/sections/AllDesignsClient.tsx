"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  X,
  Download,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Loader2,
  ArrowUpRight,
} from "lucide-react";
import type { CategoryDTO, ProjectDTO } from "@/lib/data";
import { DEMO_CATEGORIES, DEMO_PROJECTS } from "@/lib/demo-data";
import { cn } from "@/lib/utils";

interface AllDesignsClientProps {
  categories: CategoryDTO[];
  initialProjects: ProjectDTO[];
  initialTotal: number;
}

const PAGE_SIZE = 12;

export function AllDesignsClient({
  categories: initialCategories,
  initialProjects,
  initialTotal,
}: AllDesignsClientProps) {
  const categories = initialCategories.length > 0 ? initialCategories : DEMO_CATEGORIES;
  const fallbackProjects = initialProjects.length > 0 ? initialProjects : DEMO_PROJECTS;
  const [projects, setProjects] = useState<ProjectDTO[]>(
    fallbackProjects.slice(0, PAGE_SIZE)
  );
  const [total, setTotal] = useState<number>(initialTotal || fallbackProjects.length);
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(
    Math.max(1, Math.ceil((initialTotal || fallbackProjects.length) / PAGE_SIZE))
  );
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [searchInput, setSearchInput] = useState<string>("");
  const [activeSearch, setActiveSearch] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const isFirstRender = useRef(true);

  const fetchDesigns = useCallback(
    async (nextPage: number, categorySlug: string, query: string) => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          page: String(nextPage),
          limit: String(PAGE_SIZE),
          category: categorySlug,
        });
        if (query.trim()) {
          params.set("search", query.trim());
        }
        const res = await fetch(`/api/projects?${params.toString()}`);
        if (res.ok) {
          const data = await res.json();
          setProjects(data.projects || []);
          setTotal(Number(data.total ?? 0));
          setPage(Number(data.page ?? nextPage));
          setTotalPages(Number(data.totalPages ?? 1));
        }
      } catch {
        // keep current items on transient network issue
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Debounced search & category change
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const timer = setTimeout(() => {
      setActiveSearch(searchInput);
      fetchDesigns(1, activeCategory, searchInput);
    }, 260);
    return () => clearTimeout(timer);
  }, [activeCategory, searchInput, fetchDesigns]);

  // Keyboard navigation for Full View Lightbox
  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight" && projects.length > 0) {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev + 1) % projects.length
        );
      }
      if (e.key === "ArrowLeft" && projects.length > 0) {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev - 1 + projects.length) % projects.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIdx, projects.length]);

  const handleDownload = async (project: ProjectDTO) => {
    const fileName = `${project.slug || "printage-design"}.jpg`;
    try {
      const res = await fetch(project.coverImage);
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(blobUrl);
    } catch {
      window.open(project.coverImage, "_blank", "noopener,noreferrer");
    }
  };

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

  const activeLightbox =
    lightboxIdx !== null && projects[lightboxIdx] ? projects[lightboxIdx] : null;

  return (
    <section className="relative bg-[#FAFDFB] py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Category Tabs + Search Filter Bar */}
        <div className="flex flex-col gap-3 rounded-[5px] border border-[#118A36]/20 bg-white p-2.5 shadow-sm md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {[{ slug: "all", name: "All" }, ...categories].map((cat) => {
              const isSelected = activeCategory === cat.slug;
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => setActiveCategory(cat.slug)}
                  className={cn(
                    "rounded-[5px] px-3.5 py-2 text-xs font-bold transition",
                    isSelected
                      ? "bg-[#118A36] text-white shadow-sm"
                      : "bg-[#F4F7F5] text-slate-600 hover:bg-[#EBF7E3] hover:text-[#118A36]"
                  )}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#118A36]" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={`Search ${total.toLocaleString()} designs...`}
              className="w-full rounded-[5px] border border-slate-200 bg-[#FAFDFB] py-2 pl-9 pr-8 text-xs font-medium text-[#0B2214] focus:border-[#118A36] focus:bg-white focus:outline-none"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput("")}
                aria-label="Clear design search"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Designs Grid */}
        <div className="relative mt-8 min-h-[320px]">
          {loading && (
            <div className="absolute inset-0 z-20 flex items-center justify-center rounded-[8px] bg-[#FAFDFB]/75 backdrop-blur-[2px]">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#118A36]/20 bg-white px-4 py-2 text-xs font-bold text-[#118A36] shadow-md">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading designs...
              </div>
            </div>
          )}

          {projects.length === 0 ? (
            <div className="rounded-[5px] border border-dashed border-[#118A36]/25 bg-white p-12 text-center">
              <p className="text-sm font-semibold text-slate-600">
                {activeSearch
                  ? `No designs matched "${activeSearch}".`
                  : "No designs published yet."}
              </p>
              {(activeSearch || activeCategory !== "all") && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput("");
                    setActiveCategory("all");
                  }}
                  className="mt-4 rounded-[5px] bg-[#118A36] px-4 py-2 text-xs font-bold text-white hover:bg-[#0B5D24]"
                >
                  Reset Filters
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((project, idx) => (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: (idx % 6) * 0.04 }}
                  className="group flex flex-col overflow-hidden rounded-[5px] border border-[#118A36]/20 bg-white shadow-[0_10px_28px_rgba(11,93,36,0.07)] transition-all duration-300 hover:-translate-y-1 hover:border-[#118A36]/55 hover:shadow-[0_18px_42px_rgba(11,93,36,0.14)]"
                >
                  {/* Design Preview Image */}
                  <div
                    onClick={() => setLightboxIdx(idx)}
                    className="relative aspect-[16/11] cursor-pointer overflow-hidden bg-[#082414]"
                  >
                    <img
                      src={project.coverImage}
                      alt={project.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                    {/* Top Category Tag */}
                    <span className="absolute left-3 top-3 rounded-[5px] bg-white/95 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#118A36] shadow-sm backdrop-blur">
                      {project.category?.name || "Design"}
                    </span>

                    {/* Hover Actions */}
                    <div className="absolute bottom-3 right-3 flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDownload(project);
                        }}
                        className="inline-flex items-center gap-1 rounded-[5px] bg-[#118A36] px-2.5 py-1.5 text-[11px] font-bold text-white shadow-md transition hover:bg-[#0B5D24]"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setLightboxIdx(idx);
                        }}
                        className="inline-flex items-center gap-1 rounded-[5px] bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#0B2214] shadow-md transition hover:bg-[#EBF7E3] hover:text-[#118A36]"
                      >
                        <Maximize2 className="h-3.5 w-3.5" />
                        Full View
                      </button>
                    </div>
                  </div>

                  {/* Card Footer Metadata */}
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-500">
                        <span>{project.client}</span>
                        <span>{project.year}</span>
                      </div>
                      <h3 className="mt-1 font-sans text-base font-extrabold text-[#0B2214] transition-colors group-hover:text-[#118A36]">
                        {project.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                        {project.description}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Number-Only Pagination Bar (Scalable to 10,000+ Designs) */}
        {projects.length > 0 && (
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#118A36]/12 pt-6">
            <p className="text-xs font-semibold text-slate-500">
              Showing{" "}
              <span className="font-bold text-[#0B2214]">
                {(page - 1) * PAGE_SIZE + 1}–
                {Math.min(page * PAGE_SIZE, total)}
              </span>{" "}
              of{" "}
              <span className="font-bold text-[#118A36]">
                {total.toLocaleString()}
              </span>{" "}
              studio designs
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
                    onClick={() => fetchDesigns(entry, activeCategory, activeSearch)}
                    disabled={loading}
                    className={`min-w-[34px] rounded-[5px] px-3 py-1.5 text-xs font-bold transition ${
                      entry === page
                        ? "bg-[#118A36] text-white shadow-sm"
                        : "border border-[#118A36]/20 bg-white text-[#0B2214] hover:border-[#118A36] hover:text-[#118A36]"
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

      {/* FRAMELESS FULL-VIEW DESIGN LIGHTBOX */}
      <AnimatePresence>
        {activeLightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-[100] flex h-screen w-screen flex-col bg-[#040D08]/95 backdrop-blur-md"
          >
            {/* Top Bar */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex items-center justify-between border-b border-white/10 px-5 py-3.5 sm:px-8"
            >
              <div className="flex items-center gap-3">
                <span className="rounded-[5px] bg-[#118A36] px-2.5 py-1 text-xs font-extrabold text-white">
                  {(lightboxIdx ?? 0) + 1} / {projects.length}
                </span>
                <span className="text-xs font-bold uppercase tracking-wider text-[#D9F99D]">
                  {activeLightbox.category?.name}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleDownload(activeLightbox)}
                  className="inline-flex items-center gap-1.5 rounded-[5px] bg-[#118A36] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#0D722B]"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxIdx(null)}
                  className="inline-flex items-center gap-1.5 rounded-[5px] border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-white/20"
                >
                  <X className="h-4 w-4" />
                  Close
                </button>
              </div>
            </div>

            {/* Center Full-Viewport Image */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative flex min-h-0 flex-1 items-center justify-center p-4 sm:px-16"
            >
              {projects.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx((prev) =>
                      prev === null
                        ? null
                        : (prev - 1 + projects.length) % projects.length
                    )
                  }
                  aria-label="Previous design"
                  className="absolute left-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-[5px] border border-white/20 bg-black/50 text-white backdrop-blur transition hover:border-[#7AC143] hover:bg-[#118A36]"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
              )}

              <img
                src={activeLightbox.coverImage}
                alt={activeLightbox.title}
                className="max-h-full max-w-full object-contain shadow-2xl"
              />

              {projects.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx((prev) =>
                      prev === null ? null : (prev + 1) % projects.length
                    )
                  }
                  aria-label="Next design"
                  className="absolute right-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-[5px] border border-white/20 bg-black/50 text-white backdrop-blur transition hover:border-[#7AC143] hover:bg-[#118A36]"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              )}
            </div>

            {/* Bottom Details Bar */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="border-t border-white/10 bg-[#07170E]/95 px-5 py-4 text-white sm:px-8"
            >
              <div className="mx-auto flex max-w-6xl flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#7AC143]">
                    {activeLightbox.client} • {activeLightbox.year}
                  </div>
                  <h3 className="mt-0.5 font-sans text-lg font-extrabold text-white">
                    {activeLightbox.title}
                  </h3>
                  <p className="mt-1 max-w-3xl text-xs leading-relaxed text-slate-300">
                    {activeLightbox.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {activeLightbox.deliverables.map((d) => (
                    <span
                      key={d}
                      className="inline-flex items-center gap-1 rounded-[5px] bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-100"
                    >
                      <CheckCircle2 className="h-3 w-3 text-[#7AC143]" />
                      {d}
                    </span>
                  ))}
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-1 rounded-[5px] bg-[#118A36] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#0D722B]"
                  >
                    Request Similar
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

