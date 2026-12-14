"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  X,
  CheckCircle2,
  Maximize2,
  Download,
  MessageSquare,
  Send,
  ThumbsUp,
  Heart,
  Flame,
  Star,
} from "lucide-react";
import type { CategoryDTO, ProjectDTO } from "@/lib/data";
import { DEMO_CATEGORIES, DEMO_PROJECTS } from "@/lib/demo-data";
import { Reveal } from "@/components/animations/Reveal";
import { cn } from "@/lib/utils";

interface FeedbackItem {
  id: number;
  authorName: string;
  comment: string;
  createdAt: string;
}

const REACTION_OPTIONS = [
  {
    type: "LIKE",
    label: "Like",
    icon: ThumbsUp,
    badgeBg: "bg-[#1877F2]",
    activeClass: "bg-blue-50 text-[#1877F2] ring-[#1877F2]/40",
  },
  {
    type: "LOVE",
    label: "Love",
    icon: Heart,
    badgeBg: "bg-[#F43F5E]",
    activeClass: "bg-rose-50 text-[#F43F5E] ring-[#F43F5E]/40",
  },
  {
    type: "FIRE",
    label: "Fire",
    icon: Flame,
    badgeBg: "bg-[#F97316]",
    activeClass: "bg-orange-50 text-[#F97316] ring-[#F97316]/40",
  },
  {
    type: "WOW",
    label: "Top Design",
    icon: Star,
    badgeBg: "bg-[#F59E0B]",
    activeClass: "bg-amber-50 text-[#D97706] ring-[#F59E0B]/40",
  },
] as const;

const VISITOR_KEY = "printage_visitor_id";

function getOrCreateVisitorId(): string {
  try {
    const existing = window.localStorage.getItem(VISITOR_KEY);
    if (existing) return existing;
    const generated = `v_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(VISITOR_KEY, generated);
    return generated;
  } catch {
    return "v_guest_session";
  }
}

interface PortfolioSectionProps {
  categories: CategoryDTO[];
  projects: ProjectDTO[];
  totalProjects?: number;
}

const PAGE_SIZE = 18;

export function PortfolioSection({
  categories: initialCategories,
  projects: initialProjects,
  totalProjects,
}: PortfolioSectionProps) {
  const categories = initialCategories.length > 0 ? initialCategories : DEMO_CATEGORIES;
  const fallbackProjects = initialProjects.length > 0 ? initialProjects : DEMO_PROJECTS;
  const [items, setItems] = useState<ProjectDTO[]>(fallbackProjects);
  const [total, setTotal] = useState<number>(totalProjects || fallbackProjects.length);
  const [page, setPage] = useState<number>(1);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);

  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [direction, setDirection] = useState<number>(1);
  const [lightboxOpen, setLightboxOpen] = useState<boolean>(false);

  // Real DB-persisted reactions & feedback for the active design image
  const [visitorId, setVisitorId] = useState<string>("");
  const [reactionCounts, setReactionCounts] = useState<Record<string, number>>({
    LIKE: 0,
    LOVE: 0,
    CARE: 0,
    HAHA: 0,
    WOW: 0,
    FIRE: 0,
  });
  const [totalReactions, setTotalReactions] = useState<number>(0);
  const [userReactions, setUserReactions] = useState<string[]>([]);
  const [reactionTrayOpen, setReactionTrayOpen] = useState<boolean>(false);
  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);
  const [showFeedbackPanel, setShowFeedbackPanel] = useState<boolean>(false);
  const [fbName, setFbName] = useState<string>("");
  const [fbComment, setFbComment] = useState<string>("");
  const [fbSending, setFbSending] = useState<boolean>(false);
  const [fbError, setFbError] = useState<string | null>(null);

  useEffect(() => {
    setVisitorId(getOrCreateVisitorId());
  }, []);

  // Fetch paginated slice from MySQL whenever category or search changes (supports 10,000+ images)
  const fetchPage = useCallback(
    async (nextPage: number, cat: string, search: string, append: boolean) => {
      setLoadingMore(true);
      try {
        const params = new URLSearchParams({
          page: String(nextPage),
          limit: String(PAGE_SIZE),
          category: cat,
          search,
        });
        const res = await fetch(`/api/projects?${params.toString()}`);
        if (!res.ok) return;
        const data = await res.json();
        const incoming: ProjectDTO[] = data.projects || [];
        setTotal(Number(data.total ?? incoming.length));
        setPage(nextPage);
        if (append) {
          setItems((prev) => {
            const seen = new Set(prev.map((p) => p.id));
            return [...prev, ...incoming.filter((p) => !seen.has(p.id))];
          });
        } else {
          setItems(incoming);
          setActiveIndex(0);
        }
      } finally {
        setLoadingMore(false);
      }
    },
    []
  );

  useEffect(() => {
    const isInitialDefault = activeCategory === "all" && searchQuery.trim() === "";
    if (isInitialDefault && items.length === initialProjects.length && page === 1) {
      return;
    }
    const debounce = setTimeout(() => {
      fetchPage(1, activeCategory, searchQuery.trim(), false);
    }, 260);
    return () => clearTimeout(debounce);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCategory, searchQuery]);

  // Auto-prefetch next batch from MySQL when approaching the end of loaded items
  useEffect(() => {
    if (
      items.length > 0 &&
      items.length < total &&
      activeIndex >= items.length - 4 &&
      !loadingMore
    ) {
      fetchPage(page + 1, activeCategory, searchQuery.trim(), true);
    }
  }, [
    activeIndex,
    items.length,
    total,
    loadingMore,
    page,
    activeCategory,
    searchQuery,
    fetchPage,
  ]);

  const safeIndex = items.length > 0 ? Math.min(activeIndex, items.length - 1) : 0;
  const activeProject = items[safeIndex] ?? null;
  const prevProject =
    items.length > 1
      ? items[(safeIndex - 1 + items.length) % items.length]
      : null;
  const nextProject =
    items.length > 1 ? items[(safeIndex + 1) % items.length] : null;

  const handlePrev = () => {
    if (items.length <= 1) return;
    setDirection(-1);
    setActiveIndex((prev) => (prev > 0 ? prev - 1 : items.length - 1));
  };

  const handleNext = () => {
    if (items.length <= 1) return;
    setDirection(1);
    setActiveIndex((prev) => (prev < items.length - 1 ? prev + 1 : 0));
  };

  // Load real reactions & feedback from MySQL whenever the active image changes
  useEffect(() => {
    if (!activeProject || !visitorId) return;
    let cancelled = false;

    const loadEngagement = async () => {
      try {
        const [reactRes, fbRes] = await Promise.all([
          fetch(
            `/api/projects/${activeProject.id}/reactions?visitorId=${encodeURIComponent(visitorId)}`
          ),
          fetch(`/api/projects/${activeProject.id}/feedback`),
        ]);
        if (cancelled) return;
        if (reactRes.ok) {
          const rData = await reactRes.json();
          setReactionCounts(
            rData.counts || { LIKE: 0, LOVE: 0, CARE: 0, HAHA: 0, WOW: 0, FIRE: 0 }
          );
          setTotalReactions(Number(rData.total ?? 0));
          setUserReactions(rData.userReactions || []);
        }
        if (fbRes.ok) {
          const fData = await fbRes.json();
          setFeedbacks(fData.feedbacks || []);
        }
      } catch {
        // ignore transient errors
      }
    };

    loadEngagement();
    return () => {
      cancelled = true;
    };
  }, [activeProject, visitorId]);

  const handleToggleReaction = async (type: string) => {
    if (!activeProject || !visitorId) return;
    setReactionTrayOpen(false);
    const prevType = userReactions[0];
    const isSame = prevType === type;

    // Optimistic UI update (Facebook-style single reaction switch or remove)
    setUserReactions(isSame ? [] : [type]);
    setReactionCounts((prev) => {
      const next = { ...prev };
      if (prevType) next[prevType] = Math.max(0, (next[prevType] || 0) - 1);
      if (!isSame) next[type] = (next[type] || 0) + 1;
      return next;
    });
    setTotalReactions((prev) => {
      if (isSame) return Math.max(0, prev - 1);
      if (prevType) return prev;
      return prev + 1;
    });

    try {
      const res = await fetch(`/api/projects/${activeProject.id}/reactions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, visitorId }),
      });
      if (res.ok) {
        const data = await res.json();
        setReactionCounts(data.counts);
        setTotalReactions(Number(data.total ?? 0));
        setUserReactions(data.userReactions);
      }
    } catch {
      // ignore
    }
  };

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProject) return;
    setFbSending(true);
    setFbError(null);
    try {
      const res = await fetch(`/api/projects/${activeProject.id}/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ authorName: fbName, comment: fbComment }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not submit feedback.");
      }
      setFeedbacks((prev) => [data.feedback, ...prev]);
      setFbName("");
      setFbComment("");
    } catch (err) {
      setFbError(err instanceof Error ? err.message : "Failed to save feedback.");
    } finally {
      setFbSending(false);
    }
  };

  const handleDownloadImage = async (project: ProjectDTO) => {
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

  // Keyboard support in fullscreen viewer (Esc, Left, Right)
  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "ArrowRight") handleNext();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lightboxOpen, items.length]);

  return (
    <section
      id="portfolio"
      className="relative overflow-hidden bg-[#FAFDFB] py-20 text-slate-900 sm:py-24"
    >
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        {/* Clean Header */}
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#118A36]">
                Our Design Gallery
              </span>
              <h2 className="mt-2 font-sans text-3xl font-extrabold tracking-tight text-[#082414] sm:text-5xl">
                Signature Design Works
              </h2>
              <div className="mt-3 h-[3px] w-24 rounded-full bg-gradient-to-r from-[#118A36] to-[#7AC143]" />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-xs font-semibold text-slate-500">
                Showing{" "}
                <span className="font-extrabold text-[#118A36]">
                  {total.toLocaleString()}
                </span>{" "}
                studio designs
              </p>
              <Link
                href="/designs"
                className="inline-flex items-center gap-1.5 rounded-[5px] bg-[#1D2B4F] px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-white shadow-sm transition hover:bg-[#118A36]"
              >
                View All Designs
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </Reveal>

        {/* Clean Ordered Single-Row Category + Search Bar */}
        <div className="mt-8 flex flex-col gap-3 rounded-[6px] border border-slate-200/90 bg-white p-2.5 shadow-[0_8px_24px_rgba(11,93,36,0.06)] md:flex-row md:items-center md:justify-between">
          {/* Categories Left */}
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

          {/* Search Right */}
          <div className="w-full md:w-64">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${total.toLocaleString()} designs...`}
              className="w-full rounded-[5px] border border-slate-200 bg-[#FAFDFB] px-3.5 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#118A36] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* CINEMATIC 3-CARD OVERLAPPING GALLERY STAGE (Light Printage Canvas) */}
        {!activeProject ? (
          <div className="mt-12 rounded-2xl border border-slate-200 bg-white p-14 text-center shadow-sm">
            <p className="text-sm font-semibold text-slate-500">
              {loadingMore
                ? "Loading design gallery..."
                : "No design images found. Add images from Studio Admin CMS."}
            </p>
          </div>
        ) : (
          <>
            <div className="relative mx-auto mt-12 flex max-w-4xl items-center justify-center">
              {/* Left Peeking Background Image */}
              {prevProject && (
                <motion.button
                  type="button"
                  onClick={handlePrev}
                  aria-label={`Previous: ${prevProject.title}`}
                  whileHover={{ opacity: 0.78 }}
                  className="absolute left-0 top-1/2 z-10 hidden h-[76%] w-[46%] -translate-y-1/2 overflow-hidden bg-slate-200 opacity-50 shadow-lg transition sm:block"
                >
                  <img
                    src={prevProject.coverImage}
                    alt={prevProject.title}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-white/30" />
                </motion.button>
              )}

              {/* Right Peeking Background Image */}
              {nextProject && (
                <motion.button
                  type="button"
                  onClick={handleNext}
                  aria-label={`Next: ${nextProject.title}`}
                  whileHover={{ opacity: 0.78 }}
                  className="absolute right-0 top-1/2 z-10 hidden h-[76%] w-[46%] -translate-y-1/2 overflow-hidden bg-slate-200 opacity-50 shadow-lg transition sm:block"
                >
                  <img
                    src={nextProject.coverImage}
                    alt={nextProject.title}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-white/30" />
                </motion.button>
              )}

              {/* CENTER MAIN SPOTLIGHT IMAGE FRAME */}
              <div className="relative z-20 w-full max-w-[620px]">
                {/* TOP-OF-IMAGE REACTION DOCK (Facebook-Style Hover Bar) & FEEDBACK TRIGGER */}
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  {/* Left: Facebook-Style Hover Reaction Trigger + Live Summary */}
                  <div
                    onMouseEnter={() => setReactionTrayOpen(true)}
                    onMouseLeave={() => setReactionTrayOpen(false)}
                    className="relative flex items-center gap-2"
                  >
                    {/* Floating Clean Vector Reaction Dock on Hover */}
                    <AnimatePresence>
                      {reactionTrayOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 10, scale: 0.92 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 8, scale: 0.92 }}
                          transition={{ type: "spring", stiffness: 380, damping: 24 }}
                          className="absolute bottom-full left-0 z-40 mb-2 flex items-center gap-2 rounded-full border border-slate-200 bg-white px-2.5 py-2 shadow-[0_14px_38px_rgba(11,34,20,0.18)]"
                        >
                          {REACTION_OPTIONS.map((r, idx) => {
                            const Icon = r.icon;
                            const isSelected = userReactions.includes(r.type);
                            return (
                              <motion.button
                                key={r.type}
                                type="button"
                                initial={{ scale: 0.7, y: 6 }}
                                animate={{ scale: 1, y: 0 }}
                                transition={{ delay: idx * 0.03 }}
                                whileHover={{ scale: 1.25, y: -4 }}
                                whileTap={{ scale: 1.05 }}
                                onClick={() => handleToggleReaction(r.type)}
                                title={`${r.label} (${reactionCounts[r.type] || 0})`}
                                className={cn(
                                  "group relative flex h-8 w-8 items-center justify-center rounded-full text-white shadow-sm transition",
                                  r.badgeBg,
                                  isSelected ? "ring-2 ring-offset-2 ring-[#118A36]" : ""
                                )}
                              >
                                <Icon className="h-4 w-4 fill-current" />
                                <span className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 rounded-full bg-slate-900 px-2 py-0.5 text-[9px] font-bold text-white opacity-0 transition group-hover:opacity-100 whitespace-nowrap">
                                  {r.label} · {reactionCounts[r.type] || 0}
                                </span>
                              </motion.button>
                            );
                          })}
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Clean Primary React Button (Zero Cartoon Emojis!) */}
                    {(() => {
                      const activeReact = REACTION_OPTIONS.find((r) =>
                        userReactions.includes(r.type)
                      );
                      const ActiveIcon = activeReact ? activeReact.icon : Heart;
                      return (
                        <button
                          type="button"
                          onClick={() =>
                            handleToggleReaction(activeReact ? activeReact.type : "LOVE")
                          }
                          className={cn(
                            "inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold shadow-sm ring-1 transition",
                            activeReact
                              ? activeReact.activeClass
                              : "bg-white text-slate-700 ring-slate-200 hover:ring-[#118A36] hover:text-[#118A36]"
                          )}
                        >
                          <ActiveIcon
                            className={cn(
                              "h-3.5 w-3.5",
                              activeReact ? "fill-current" : ""
                            )}
                          />
                          <span>{activeReact ? activeReact.label : "Like"}</span>
                          <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-extrabold text-slate-700">
                            {totalReactions}
                          </span>
                        </button>
                      );
                    })()}
                  </div>

                  {/* Right: Feedback Trigger Pill */}
                  <button
                    type="button"
                    onClick={() => setShowFeedbackPanel((prev) => !prev)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold shadow-sm ring-1 transition",
                      showFeedbackPanel
                        ? "bg-[#118A36] text-white ring-[#118A36]"
                        : "bg-white text-slate-700 ring-slate-200 hover:border-[#118A36] hover:text-[#118A36]"
                    )}
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    <span>Feedback ({feedbacks.length})</span>
                  </button>
                </div>

                {/* Outlined Square Left Arrow */}
                {items.length > 1 && (
                  <motion.button
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.94 }}
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous design"
                    className="absolute -left-3 top-1/2 z-30 flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-[#118A36] bg-white text-[#118A36] shadow-md transition hover:bg-[#118A36] hover:text-white sm:-left-11"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </motion.button>
                )}

                {/* Outlined Square Right Arrow */}
                {items.length > 1 && (
                  <motion.button
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.94 }}
                    type="button"
                    onClick={handleNext}
                    aria-label="Next design"
                    className="absolute -right-3 top-1/2 z-30 flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-[#118A36] bg-white text-[#118A36] shadow-md transition hover:bg-[#118A36] hover:text-white sm:-right-11"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </motion.button>
                )}

                {/* Main Frameless Image Container */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 shadow-[0_24px_65px_rgba(11,34,20,0.22)]">
                  <AnimatePresence mode="wait" custom={direction}>
                    <motion.img
                      key={activeProject.id}
                      src={activeProject.coverImage}
                      alt={activeProject.title}
                      custom={direction}
                      initial={{ opacity: 0, x: direction * 36, scale: 1.03 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      exit={{ opacity: 0, x: direction * -36, scale: 0.98 }}
                      transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                      onClick={() => setLightboxOpen(true)}
                      className="h-full w-full cursor-pointer object-cover"
                    />
                  </AnimatePresence>
                </div>

                {/* Overhanging Action Buttons (Download + Full View) */}
                <div className="absolute -bottom-4 right-5 z-30 flex items-center gap-2">
                  <motion.button
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    type="button"
                    onClick={() => handleDownloadImage(activeProject)}
                    className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#118A36] px-4 py-2.5 text-xs font-extrabold tracking-wide text-white shadow-[0_10px_24px_rgba(17,138,54,0.34)] transition hover:bg-[#0D722B]"
                  >
                    Download
                    <Download className="h-3.5 w-3.5" />
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-[4px] border border-slate-200 bg-white px-4 py-2.5 text-xs font-extrabold tracking-wide text-[#082414] shadow-[0_10px_24px_rgba(11,34,20,0.14)] transition hover:border-[#118A36] hover:text-[#118A36]"
                  >
                    Full View
                    <Maximize2 className="h-3.5 w-3.5" />
                  </motion.button>
                </div>
              </div>
            </div>

            {/* CAPTION ROW BELOW CENTER IMAGE */}
            <div className="mx-auto mt-8 flex max-w-[620px] items-center justify-between px-1">
              <div>
                <h3 className="font-sans text-lg font-extrabold tracking-tight text-[#082414] sm:text-xl">
                  {activeProject.title}
                </h3>
                <p className="text-xs font-semibold text-slate-500">
                  {activeProject.category.name} &bull; {activeProject.client} &bull;{" "}
                  <span className="font-bold text-[#118A36]">
                    {safeIndex + 1} / {total.toLocaleString()}
                  </span>
                </p>
              </div>
              <span className="text-xs font-bold text-slate-400">
                {totalReactions} {totalReactions === 1 ? "reaction" : "reactions"}
              </span>
            </div>

            {/* EXPANDABLE VISITOR FEEDBACK PANEL (Saved Directly to MySQL!) */}
            <AnimatePresence>
              {showFeedbackPanel && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.24 }}
                  className="mx-auto mt-5 max-w-4xl overflow-hidden"
                >
                  <div className="rounded-xl border border-slate-200 border-l-[3.5px] border-l-[#118A36] bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                      <h4 className="font-sans text-sm font-extrabold text-slate-900">
                        Design Feedback for &ldquo;{activeProject.title}&rdquo;
                      </h4>
                      <span className="text-[11px] font-semibold text-slate-400">
                        {feedbacks.length} {feedbacks.length === 1 ? "review" : "reviews"}
                      </span>
                    </div>

                    {/* Submit Real Feedback Form */}
                    <form
                      onSubmit={handleSubmitFeedback}
                      className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-12"
                    >
                      <input
                        required
                        type="text"
                        value={fbName}
                        onChange={(e) => setFbName(e.target.value)}
                        placeholder="Your Name"
                        className="sm:col-span-3 rounded-[5px] border border-slate-200 bg-[#FAFDFB] px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#118A36] focus:bg-white focus:outline-none"
                      />
                      <input
                        required
                        type="text"
                        value={fbComment}
                        onChange={(e) => setFbComment(e.target.value)}
                        placeholder="Share your feedback on this design..."
                        className="sm:col-span-7 rounded-[5px] border border-slate-200 bg-[#FAFDFB] px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#118A36] focus:bg-white focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={fbSending}
                        className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-[5px] bg-[#118A36] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#0D722B] disabled:opacity-60"
                      >
                        <Send className="h-3.5 w-3.5" />
                        {fbSending ? "Saving..." : "Post"}
                      </button>
                    </form>

                    {fbError && (
                      <p className="mt-2 text-xs font-semibold text-rose-600">{fbError}</p>
                    )}

                    {/* Saved Feedback List */}
                    <div className="mt-4 max-h-48 space-y-2.5 overflow-y-auto pr-1">
                      {feedbacks.length === 0 ? (
                        <p className="text-xs text-slate-400">
                          No feedback yet. Be the first to react or share your thoughts!
                        </p>
                      ) : (
                        feedbacks.map((fb) => (
                          <div
                            key={fb.id}
                            className="rounded-lg border border-slate-100 bg-[#FAFDFB] px-3.5 py-2.5"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-slate-900">
                                {fb.authorName}
                              </span>
                              <span className="text-[10px] text-slate-400">
                                {new Date(fb.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                            <p className="mt-1 text-xs leading-relaxed text-slate-600">
                              {fb.comment}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Full Design Description & Deliverables are shown inside Full View */}
          </>
        )}
      </div>

      {/* TRUE FULL-DISPLAY EDGE-TO-EDGE LIGHTBOX (Zero Modal Frame + Download!) */}
      <AnimatePresence>
        {lightboxOpen && activeProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-[90] flex h-screen w-screen flex-col bg-black/95 text-white backdrop-blur-md"
          >
            {/* Floating Top Bar */}
            <div className="z-20 flex items-center justify-between bg-gradient-to-b from-black/80 to-transparent px-4 py-4 sm:px-8">
              <div className="flex items-center gap-3">
                <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-[#D9F99D]">
                  {safeIndex + 1} / {total.toLocaleString()}
                </span>
                <span className="hidden sm:inline text-sm font-bold text-white">
                  {activeProject.title}
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleDownloadImage(activeProject)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#7AC143] px-4 py-2 text-xs font-extrabold text-[#062410] shadow transition hover:bg-[#A3E635]"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(false)}
                  aria-label="Close fullscreen"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white hover:text-slate-900"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Full-Viewport Edge-to-Edge Image Stage */}
            <div className="relative flex flex-1 items-center justify-center overflow-hidden px-2 sm:px-14">
              {items.length > 1 && (
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous image"
                  className="absolute left-3 top-1/2 z-20 flex h-12 w-12 -translate-y-1/2 items-center justify-center border border-[#7AC143] bg-black/60 text-white backdrop-blur transition hover:bg-[#7AC143] hover:text-[#062410] sm:left-6"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
              )}

              <AnimatePresence mode="wait" custom={direction}>
                <motion.img
                  key={`full-${activeProject.id}`}
                  src={activeProject.coverImage}
                  alt={activeProject.title}
                  custom={direction}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.25 }}
                  className="max-h-[78vh] max-w-full object-contain"
                />
              </AnimatePresence>

              {items.length > 1 && (
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next image"
                  className="absolute right-3 top-1/2 z-20 flex h-12 w-12 -translate-y-1/2 items-center justify-center border border-[#7AC143] bg-black/60 text-white backdrop-blur transition hover:bg-[#7AC143] hover:text-[#062410] sm:right-6"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              )}
            </div>

            {/* Full View Bottom Details: Description + Deliverables + CTA */}
            <div className="z-20 bg-gradient-to-t from-black/95 via-black/80 to-transparent px-5 pb-5 pt-4 sm:px-10">
              <div className="mx-auto grid max-w-5xl grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
                <div className="md:col-span-7">
                  <h3 className="font-sans text-lg font-extrabold text-white sm:text-xl">
                    {activeProject.title}
                  </h3>
                  <p className="mt-0.5 text-xs font-bold text-[#7AC143]">
                    {activeProject.client} &bull; {activeProject.category.name} &bull;{" "}
                    {activeProject.year} &bull; {activeProject.tagline}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
                    {activeProject.description}
                  </p>
                </div>

                <div className="flex flex-col gap-2.5 md:col-span-5 md:items-end">
                  <div className="flex flex-wrap gap-1.5 md:justify-end">
                    {activeProject.deliverables.map((d) => (
                      <span
                        key={d}
                        className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-100"
                      >
                        <CheckCircle2 className="h-3 w-3 text-[#7AC143]" />
                        {d}
                      </span>
                    ))}
                  </div>
                  <a
                    href="#contact"
                    onClick={() => setLightboxOpen(false)}
                    className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#7AC143] transition hover:text-white"
                  >
                    Request Similar Design
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
