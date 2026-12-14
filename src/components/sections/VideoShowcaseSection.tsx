"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play,
  ThumbsUp,
  Heart,
  Flame,
  Star,
  MessageSquare,
  Send,
  X,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  Loader2,
  ArrowUpRight,
} from "lucide-react";
import type { VideoReelDTO } from "@/lib/data";
import { DEMO_VIDEOS } from "@/lib/demo-data";
import { cn } from "@/lib/utils";

interface VideoShowcaseSectionProps {
  videos: VideoReelDTO[];
  totalVideos?: number;
}

const PAGE_SIZE = 4;

interface VideoFeedbackItem {
  id: number;
  authorName: string;
  comment: string;
  createdAt: string;
}

interface ReactionState {
  counts: Record<string, number>;
  total: number;
  userReactions: string[];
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
    label: "Top Reel",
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

export function VideoShowcaseSection({
  videos: initialVideos,
  totalVideos: initialTotal,
}: VideoShowcaseSectionProps) {
  const fallbackVideos = initialVideos.length > 0 ? initialVideos : DEMO_VIDEOS;
  const [videos, setVideos] = useState<VideoReelDTO[]>(fallbackVideos.slice(0, PAGE_SIZE));
  const [total, setTotal] = useState<number>(initialTotal || fallbackVideos.length);
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(
    Math.max(1, Math.ceil((initialTotal || fallbackVideos.length) / PAGE_SIZE))
  );
  const [loadingPage, setLoadingPage] = useState<boolean>(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [fullViewOpen, setFullViewOpen] = useState(false);
  const [visitorId, setVisitorId] = useState("");

  // Per-video real MySQL reaction & feedback states
  const [reactionsMap, setReactionsMap] = useState<Record<number, ReactionState>>({});
  const [showReactionTray, setShowReactionTray] = useState(false);
  const [showFeedbackPanel, setShowFeedbackPanel] = useState(false);
  const [feedbacks, setFeedbacks] = useState<VideoFeedbackItem[]>([]);
  const [feedbackCounts, setFeedbackCounts] = useState<Record<number, number>>({});
  const [fbName, setFbName] = useState("");
  const [fbComment, setFbComment] = useState("");
  const [fbSending, setFbSending] = useState(false);

  useEffect(() => {
    setVisitorId(getOrCreateVisitorId());
  }, []);

  const safeIndex = videos.length > 0 ? activeIndex % videos.length : 0;
  const activeVideo = videos.length > 0 ? videos[safeIndex] : null;

  // Ordered right-side cards starting from the active video and wrapping cleanly
  const orderedSlides = useMemo(() => {
    if (videos.length === 0) return [];
    const list: { video: VideoReelDTO; originalIndex: number }[] = [];
    for (let offset = 0; offset < videos.length; offset++) {
      const idx = (safeIndex + offset) % videos.length;
      list.push({ video: videos[idx], originalIndex: idx });
    }
    return list;
  }, [videos, safeIndex]);

  // Load real reactions & feedback for the active video
  useEffect(() => {
    if (!visitorId || !activeVideo) return;
    let cancelled = false;
    (async () => {
      try {
        const [rRes, fRes] = await Promise.all([
          fetch(
            `/api/videos/${activeVideo.id}/reactions?visitorId=${encodeURIComponent(visitorId)}`
          ),
          fetch(`/api/videos/${activeVideo.id}/feedback`),
        ]);
        if (cancelled) return;
        if (rRes.ok) {
          const rData = await rRes.json();
          setReactionsMap((prev) => ({ ...prev, [activeVideo.id]: rData }));
        }
        if (fRes.ok) {
          const fData = await fRes.json();
          setFeedbacks(fData.feedbacks || []);
          setFeedbackCounts((prev) => ({
            ...prev,
            [activeVideo.id]: Number(fData.total ?? 0),
          }));
        }
      } catch {
        // ignore transient network errors
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activeVideo?.id, visitorId]);

  // Keyboard navigation when Full View Video Lightbox is open
  useEffect(() => {
    if (!fullViewOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFullViewOpen(false);
      if (e.key === "ArrowRight" && videos.length > 1) {
        setActiveIndex((prev) => (prev + 1) % videos.length);
      }
      if (e.key === "ArrowLeft" && videos.length > 1) {
        setActiveIndex((prev) => (prev - 1 + videos.length) % videos.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [fullViewOpen, videos.length]);

  const fetchVideoPage = useCallback(async (nextPage: number) => {
    setLoadingPage(true);
    try {
      const res = await fetch(`/api/videos?page=${nextPage}&limit=${PAGE_SIZE}`);
      if (res.ok) {
        const data = await res.json();
        setVideos(data.videos || []);
        setTotal(Number(data.total ?? 0));
        setPage(Number(data.page ?? nextPage));
        setTotalPages(Number(data.totalPages ?? 1));
        setActiveIndex(0);
      }
    } catch {
      // keep existing videos on transient error
    } finally {
      setLoadingPage(false);
    }
  }, []);

  const handlePrevPage = () => {
    if (page <= 1 || loadingPage) return;
    fetchVideoPage(page - 1);
  };

  const handleNextPage = () => {
    if (page >= totalPages || loadingPage) return;
    fetchVideoPage(page + 1);
  };

  const handleSelectSlide = (idx: number) => {
    setActiveIndex(idx);
  };

  const globalStartIndex = (page - 1) * PAGE_SIZE;
  const formatVideoNumber = (num: number) => (num < 10 ? `0${num}` : `${num}`);

  const handleToggleReaction = async (videoId: number, type: string) => {
    if (!visitorId) return;
    setShowReactionTray(false);

    const current = reactionsMap[videoId] || {
      counts: { LIKE: 0, LOVE: 0, FIRE: 0, WOW: 0 },
      total: 0,
      userReactions: [],
    };
    const prevType = current.userReactions[0];
    const isSame = prevType === type;

    const nextCounts = { ...current.counts };
    if (prevType) nextCounts[prevType] = Math.max(0, (nextCounts[prevType] || 0) - 1);
    if (!isSame) nextCounts[type] = (nextCounts[type] || 0) + 1;

    setReactionsMap((prev) => ({
      ...prev,
      [videoId]: {
        counts: nextCounts,
        total: isSame
          ? Math.max(0, current.total - 1)
          : prevType
          ? current.total
          : current.total + 1,
        userReactions: isSame ? [] : [type],
      },
    }));

    try {
      const res = await fetch(`/api/videos/${videoId}/reactions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, visitorId }),
      });
      if (res.ok) {
        const data = await res.json();
        setReactionsMap((prev) => ({ ...prev, [videoId]: data }));
      }
    } catch {
      // ignore
    }
  };

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeVideo) return;
    setFbSending(true);
    try {
      const res = await fetch(`/api/videos/${activeVideo.id}/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ authorName: fbName, comment: fbComment }),
      });
      if (res.ok) {
        const data = await res.json();
        setFeedbacks((prev) => [data.feedback, ...prev]);
        setFeedbackCounts((prev) => ({
          ...prev,
          [activeVideo.id]: (prev[activeVideo.id] || 0) + 1,
        }));
        setFbName("");
        setFbComment("");
      }
    } finally {
      setFbSending(false);
    }
  };

  const activeReactions = activeVideo
    ? reactionsMap[activeVideo.id] || {
        counts: { LIKE: 0, LOVE: 0, FIRE: 0, WOW: 0 },
        total: 0,
        userReactions: [],
      }
    : { counts: {}, total: 0, userReactions: [] };

  const activeReactOption = REACTION_OPTIONS.find((r) =>
    activeReactions.userReactions.includes(r.type)
  );
  const ActiveReactIcon = activeReactOption ? activeReactOption.icon : Heart;
  const activeFbCount = activeVideo ? feedbackCounts[activeVideo.id] ?? 0 : 0;

  return (
    <section
      id="videos"
      className="relative w-full overflow-hidden bg-white py-16 sm:py-24"
    >
      {/* FULL-WIDTH EDITORIAL SLIDER LAYOUT */}
      <div className="w-full pl-4 sm:pl-10 lg:pl-16 pr-0">
        {videos.length === 0 ? (
          <div className="mr-4 sm:mr-10 lg:mr-16 rounded-[8px] border border-dashed border-[#118A36]/25 bg-white p-12 text-center text-sm font-semibold text-slate-500">
            No video reels published yet. Add videos from the Admin Panel.
          </div>
        ) : (
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
            {/* LEFT SIDE: VERTICAL STEPPER RAIL + EDITORIAL CONTENT (5 Cols) */}
            <div className="flex items-center gap-6 pr-4 sm:gap-10 sm:pr-10 lg:col-span-5 lg:pr-6">
              {/* 1. VERTICAL PROGRESS DOT STEPPER (Always 4 Videos Per Page + Up/Down Pagination Arrows) */}
              <div className="flex flex-col items-center gap-3 py-1">
                <button
                  type="button"
                  onClick={handlePrevPage}
                  disabled={page <= 1 || loadingPage}
                  aria-label="Previous 4 videos"
                  title="Previous 4 videos"
                  className="flex h-8 w-8 items-center justify-center rounded-[5px] border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-[#1D2B4F] hover:bg-[#1D2B4F] hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <ChevronUp className="h-4 w-4" />
                </button>

                <div className="relative flex flex-col items-center py-2">
                  {/* Continuous Vertical Track Line */}
                  <div className="pointer-events-none absolute bottom-3 top-3 w-[1.5px] bg-slate-200" />

                  <div className="relative z-10 flex flex-col items-center gap-5">
                    {videos.map((v, idx) => {
                      const isCurrent = idx === safeIndex;
                      const globalNum = globalStartIndex + idx + 1;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => handleSelectSlide(idx)}
                          aria-label={`View video ${globalNum}: ${v.title}`}
                          className="group relative flex h-8 w-8 items-center justify-center focus:outline-none"
                        >
                          <motion.span
                            layout
                            transition={{ type: "spring", stiffness: 360, damping: 26 }}
                            className={cn(
                              "flex items-center justify-center rounded-full font-sans font-extrabold transition-colors",
                              isCurrent
                                ? "h-8 min-w-[32px] px-1.5 bg-[#1D2B4F] text-[11px] text-white shadow-md ring-4 ring-slate-100"
                                : "h-2.5 w-2.5 bg-slate-300 group-hover:scale-125 group-hover:bg-[#118A36]"
                            )}
                          >
                            {isCurrent ? globalNum : ""}
                          </motion.span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleNextPage}
                  disabled={page >= totalPages || loadingPage}
                  aria-label="Next 4 videos"
                  title="Next 4 videos"
                  className="flex h-8 w-8 items-center justify-center rounded-[5px] border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-[#1D2B4F] hover:bg-[#1D2B4F] hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <ChevronDown className="h-4 w-4" />
                </button>

                <span className="text-[10px] font-bold text-slate-500">
                  {page}/{totalPages}
                </span>
              </div>

              {/* 2. ACTIVE VIDEO EDITORIAL TITLE, DESCRIPTION & ACTIONS */}
              <div className="min-w-0 flex-1">
                <AnimatePresence mode="wait">
                  {activeVideo && (
                    <motion.div
                      key={activeVideo.id}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.28 }}
                    >
                      <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#1D2B4F]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#118A36]" />
                        {activeVideo.subtitle} • {activeVideo.client}
                      </div>

                      <h2 className="mt-4 font-sans text-3xl font-black leading-[1.08] tracking-tight text-[#0F172A] sm:text-5xl">
                        {activeVideo.title}
                      </h2>

                      <p className="mt-4 max-w-md text-xs leading-relaxed text-slate-600 sm:text-sm">
                        {activeVideo.description}
                      </p>

                      {/* Primary Reference-Style Rectangular CTA + Reactions & Feedback */}
                      <div className="mt-7 flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setFullViewOpen(true)}
                          className="inline-flex items-center gap-2 rounded-[5px] bg-[#1D2B4F] px-6 py-2.5 text-xs font-extrabold uppercase tracking-[0.12em] text-white shadow-md transition hover:bg-[#118A36]"
                        >
                          <Play className="h-3.5 w-3.5 fill-current" />
                          Watch Full Video
                        </button>

                        {/* Real MySQL Reaction Button with Hover Dock */}
                        <div
                          onMouseEnter={() => setShowReactionTray(true)}
                          onMouseLeave={() => setShowReactionTray(false)}
                          className="relative"
                        >
                          <AnimatePresence>
                            {showReactionTray && (
                              <motion.div
                                initial={{ opacity: 0, y: 8, scale: 0.92 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 6, scale: 0.92 }}
                                transition={{ type: "spring", stiffness: 380, damping: 24 }}
                                className="absolute bottom-full left-0 z-30 mb-2 flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2 py-1.5 shadow-xl"
                              >
                                {REACTION_OPTIONS.map((r) => {
                                  const Icon = r.icon;
                                  return (
                                    <motion.button
                                      key={r.type}
                                      type="button"
                                      whileHover={{ scale: 1.22, y: -3 }}
                                      onClick={() =>
                                        handleToggleReaction(activeVideo.id, r.type)
                                      }
                                      title={`${r.label} (${activeReactions.counts[r.type] || 0})`}
                                      className={cn(
                                        "flex h-7 w-7 items-center justify-center rounded-full text-white shadow-sm",
                                        r.badgeBg
                                      )}
                                    >
                                      <Icon className="h-3.5 w-3.5 fill-current" />
                                    </motion.button>
                                  );
                                })}
                              </motion.div>
                            )}
                          </AnimatePresence>

                          <button
                            type="button"
                            onClick={() =>
                              handleToggleReaction(
                                activeVideo.id,
                                activeReactOption ? activeReactOption.type : "LOVE"
                              )
                            }
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-[5px] px-3.5 py-2.5 text-xs font-bold shadow-sm ring-1 transition",
                              activeReactOption
                                ? activeReactOption.activeClass
                                : "bg-white text-slate-700 ring-slate-200 hover:text-[#118A36] hover:ring-[#118A36]"
                            )}
                          >
                            <ActiveReactIcon
                              className={cn(
                                "h-3.5 w-3.5",
                                activeReactOption ? "fill-current" : ""
                              )}
                            />
                            <span>
                              {activeReactOption ? activeReactOption.label : "Like"}
                            </span>
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-extrabold text-slate-700">
                              {activeReactions.total}
                            </span>
                          </button>
                        </div>

                        {/* Feedback Toggle */}
                        <button
                          type="button"
                          onClick={() => setShowFeedbackPanel((p) => !p)}
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-[5px] px-3.5 py-2.5 text-xs font-bold shadow-sm ring-1 transition",
                            showFeedbackPanel
                              ? "bg-[#0B2214] text-white ring-[#0B2214]"
                              : "bg-white text-slate-700 ring-slate-200 hover:text-[#118A36] hover:ring-[#118A36]"
                          )}
                        >
                          <MessageSquare className="h-3.5 w-3.5" />
                          <span>Feedback ({activeFbCount})</span>
                        </button>

                        {/* View All Videos Page Button */}
                        <Link
                          href="/videos"
                          className="inline-flex items-center gap-1.5 rounded-[5px] border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-extrabold text-[#1D2B4F] transition hover:border-[#118A36] hover:text-[#118A36]"
                        >
                          View All Videos
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* RIGHT SIDE: FULL-BLEED ASYMMETRIC HORIZONTAL VIDEO CARDS (7 Cols, Bleeds to Right Edge) */}
            <div className="relative overflow-hidden lg:col-span-7">
              {loadingPage && (
                <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#F3F7F4]/70 backdrop-blur-[2px]">
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#118A36]/20 bg-white px-4 py-2 text-xs font-bold text-[#118A36] shadow-md">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading videos...
                  </div>
                </div>
              )}

              <div className="flex items-center gap-5 overflow-x-auto pb-4 pr-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:overflow-hidden lg:pr-0">
                {orderedSlides.map(({ video, originalIndex }, pos) => {
                  const isActive = pos === 0;
                  const globalNum = globalStartIndex + originalIndex + 1;

                  return (
                    <motion.div
                      key={video.id}
                      layout
                      transition={{ type: "spring", stiffness: 260, damping: 28 }}
                      onClick={() => {
                        if (isActive) {
                          setFullViewOpen(true);
                        } else {
                          handleSelectSlide(originalIndex);
                        }
                      }}
                      className={cn(
                        "group relative shrink-0 cursor-pointer overflow-hidden rounded-[12px] bg-[#0B2214] transition-all duration-300",
                        isActive
                          ? "h-[390px] w-[275px] shadow-[0_24px_60px_rgba(11,93,36,0.22)] ring-2 ring-[#118A36]/40 sm:h-[450px] sm:w-[330px]"
                          : "h-[310px] w-[215px] opacity-90 shadow-[0_14px_34px_rgba(11,34,20,0.14)] ring-1 ring-slate-300/60 hover:opacity-100 sm:h-[365px] sm:w-[260px]"
                      )}
                    >
                      {video.posterUrl ? (
                        <img
                          src={video.posterUrl}
                          alt={video.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      ) : (
                        <video
                          src={`${video.videoUrl}#t=0.5`}
                          muted
                          playsInline
                          preload="metadata"
                          aria-label={video.title}
                          className="pointer-events-none h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      )}
                      <div
                        className={cn(
                          "absolute inset-0 transition-opacity duration-300",
                          isActive
                            ? "bg-gradient-to-t from-[#082414]/85 via-[#082414]/20 to-transparent"
                            : "bg-gradient-to-t from-[#082414]/80 via-[#082414]/35 to-[#082414]/15 group-hover:via-[#082414]/20"
                        )}
                      />

                      {/* Top Slide Number & Duration Pill */}
                      <div className="absolute left-3.5 right-3.5 top-3.5 flex items-center justify-between">
                        <span
                          className={cn(
                            "inline-flex h-7 min-w-[28px] items-center justify-center rounded-[5px] px-2 text-[11px] font-extrabold backdrop-blur",
                            isActive
                              ? "bg-[#118A36] text-white"
                              : "bg-black/45 text-white/90"
                          )}
                        >
                          {formatVideoNumber(globalNum)}
                        </span>
                        <span className="rounded-[5px] bg-black/55 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur">
                          {video.duration}
                        </span>
                      </div>

                      {/* DEAD-CENTER PLAY ICON (Flex-centered wrapper so Framer scale never offsets it!) */}
                      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.94 }}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (!isActive) handleSelectSlide(originalIndex);
                            setFullViewOpen(true);
                          }}
                          aria-label={`Play ${video.title} in full view`}
                          className={cn(
                            "pointer-events-auto flex items-center justify-center rounded-full bg-white/95 text-[#118A36] shadow-2xl backdrop-blur transition hover:bg-[#118A36] hover:text-white",
                            isActive ? "h-16 w-16" : "h-12 w-12 opacity-90"
                          )}
                        >
                          <Play
                            className={cn(
                              "ml-0.5 fill-current",
                              isActive ? "h-6 w-6" : "h-5 w-5"
                            )}
                          />
                        </motion.button>
                      </div>

                      {/* Bottom Title & Full-View Hint Overlay */}
                      <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-2 text-white">
                        <div className="min-w-0">
                          <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#D9F99D]">
                            {video.subtitle}
                          </div>
                          <h3
                            className={cn(
                              "mt-0.5 truncate font-sans font-extrabold",
                              isActive ? "text-lg" : "text-sm"
                            )}
                          >
                            {video.title}
                          </h3>
                        </div>
                        {isActive && (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-[5px] bg-white/15 px-2 py-1 text-[10px] font-bold text-white backdrop-blur">
                            <Maximize2 className="h-3 w-3" />
                            Full View
                          </span>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* EXPANDABLE REAL MYSQL VIDEO FEEDBACK PANEL */}
        <AnimatePresence>
          {showFeedbackPanel && activeVideo && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.24 }}
              className="mt-8 overflow-hidden pr-4 sm:pr-10 lg:pr-16"
            >
              <div className="rounded-[8px] border border-slate-200 border-l-[4px] border-l-[#118A36] bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <h4 className="font-sans text-sm font-extrabold text-[#0B2214]">
                    Feedback for &ldquo;{activeVideo.title}&rdquo;
                  </h4>
                  <button
                    type="button"
                    onClick={() => setShowFeedbackPanel(false)}
                    className="rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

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
                    className="sm:col-span-3 rounded-[5px] border border-slate-200 bg-[#FAFDFB] px-3 py-2 text-xs text-slate-800 focus:border-[#118A36] focus:bg-white focus:outline-none"
                  />
                  <input
                    required
                    type="text"
                    value={fbComment}
                    onChange={(e) => setFbComment(e.target.value)}
                    placeholder="Share your feedback on this video..."
                    className="sm:col-span-7 rounded-[5px] border border-slate-200 bg-[#FAFDFB] px-3 py-2 text-xs text-slate-800 focus:border-[#118A36] focus:bg-white focus:outline-none"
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

                <div className="mt-4 max-h-44 space-y-2 overflow-y-auto">
                  {feedbacks.length === 0 ? (
                    <p className="text-xs text-slate-400">
                      No feedback yet. Be the first to comment on this video!
                    </p>
                  ) : (
                    feedbacks.map((fb) => (
                      <div
                        key={fb.id}
                        className="rounded-[5px] border border-slate-100 bg-[#FAFDFB] px-3.5 py-2.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[#0B2214]">
                            {fb.authorName}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {new Date(fb.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-600">{fb.comment}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* FULL-VIEW VIDEO LIGHTBOX WITH COMPLETE VIDEO DETAILS */}
      <AnimatePresence>
        {fullViewOpen && activeVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setFullViewOpen(false)}
            className="fixed inset-0 z-[100] flex h-screen w-screen flex-col bg-[#040D08]/95 backdrop-blur-md"
          >
            {/* Top Bar: Counter + Close */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex items-center justify-between border-b border-white/10 px-5 py-3.5 sm:px-8"
            >
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center rounded-[5px] bg-[#118A36] px-2.5 py-1 text-xs font-extrabold text-white">
                  {formatVideoNumber(globalStartIndex + safeIndex + 1)} / {total.toLocaleString()}
                </span>
                <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#D9F99D]">
                  {activeVideo.subtitle}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setFullViewOpen(false)}
                aria-label="Close full view"
                className="inline-flex items-center gap-1.5 rounded-[5px] border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#118A36] hover:border-[#118A36]"
              >
                <X className="h-4 w-4" />
                Close
              </button>
            </div>

            {/* Center Full-View Video Stage */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative flex min-h-0 flex-1 items-center justify-center px-4 py-4 sm:px-14"
            >
              {videos.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((prev) => (prev - 1 + videos.length) % videos.length)
                  }
                  aria-label="Previous video"
                  className="absolute left-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-[5px] border border-white/20 bg-black/50 text-white backdrop-blur transition hover:border-[#7AC143] hover:bg-[#118A36]"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
              )}

              <video
                key={activeVideo.id}
                src={activeVideo.videoUrl}
                poster={activeVideo.posterUrl || undefined}
                autoPlay
                controls
                className="max-h-full max-w-full rounded-[8px] bg-black shadow-2xl ring-1 ring-white/15"
              />

              {videos.length > 1 && (
                <button
                  type="button"
                  onClick={() => setActiveIndex((prev) => (prev + 1) % videos.length)}
                  aria-label="Next video"
                  className="absolute right-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-[5px] border border-white/20 bg-black/50 text-white backdrop-blur transition hover:border-[#7AC143] hover:bg-[#118A36]"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              )}
            </div>

            {/* Bottom Video Details Bar (Shown in Full View) */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="border-t border-white/10 bg-[#07170E]/95 px-5 py-4 text-white sm:px-8"
            >
              <div className="mx-auto flex max-w-6xl flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#7AC143]">
                    <span>Client: {activeVideo.client}</span>
                    <span>•</span>
                    <span>Duration: {activeVideo.duration}</span>
                    <span>•</span>
                    <span>{activeVideo.subtitle}</span>
                  </div>
                  <h3 className="mt-1 font-sans text-lg font-extrabold text-white sm:text-xl">
                    {activeVideo.title}
                  </h3>
                  <p className="mt-1 max-w-3xl text-xs leading-relaxed text-slate-300 sm:text-sm">
                    {activeVideo.description}
                  </p>
                </div>

                {/* Live Reactions in Full View */}
                <div className="flex flex-wrap items-center gap-2">
                  {REACTION_OPTIONS.map((r) => {
                    const Icon = r.icon;
                    const selected = activeReactions.userReactions.includes(r.type);
                    return (
                      <button
                        key={r.type}
                        type="button"
                        onClick={() => handleToggleReaction(activeVideo.id, r.type)}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-[5px] px-3 py-1.5 text-xs font-bold transition",
                          selected
                            ? "bg-[#118A36] text-white ring-1 ring-[#7AC143]"
                            : "bg-white/10 text-slate-200 hover:bg-white/20"
                        )}
                      >
                        <Icon className={cn("h-3.5 w-3.5", selected ? "fill-current" : "")} />
                        <span>{r.label}</span>
                        <span className="rounded bg-black/30 px-1.5 py-0.5 text-[10px]">
                          {activeReactions.counts[r.type] || 0}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
