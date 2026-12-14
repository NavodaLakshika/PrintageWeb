"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  X,
  Play,
  ChevronLeft,
  ChevronRight,
  ThumbsUp,
  Heart,
  Flame,
  Star,
  MessageSquare,
  Send,
  Loader2,
} from "lucide-react";
import type { VideoReelDTO } from "@/lib/data";
import { DEMO_VIDEOS } from "@/lib/demo-data";
import { cn } from "@/lib/utils";

interface AllVideosClientProps {
  initialVideos: VideoReelDTO[];
  initialTotal: number;
}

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
  { type: "LIKE", label: "Like", icon: ThumbsUp },
  { type: "LOVE", label: "Love", icon: Heart },
  { type: "FIRE", label: "Fire", icon: Flame },
  { type: "WOW", label: "Top Reel", icon: Star },
] as const;

const PAGE_SIZE = 12;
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

export function AllVideosClient({
  initialVideos,
  initialTotal,
}: AllVideosClientProps) {
  const fallbackVideos = initialVideos.length > 0 ? initialVideos : DEMO_VIDEOS;
  const [videos, setVideos] = useState<VideoReelDTO[]>(
    fallbackVideos.slice(0, PAGE_SIZE)
  );
  const [total, setTotal] = useState<number>(initialTotal || fallbackVideos.length);
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(
    Math.max(1, Math.ceil((initialTotal || fallbackVideos.length) / PAGE_SIZE))
  );
  const [searchInput, setSearchInput] = useState<string>("");
  const [activeSearch, setActiveSearch] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const [visitorId, setVisitorId] = useState<string>("");
  const [reactionsMap, setReactionsMap] = useState<Record<number, ReactionState>>({});
  const [feedbacks, setFeedbacks] = useState<VideoFeedbackItem[]>([]);
  const [showFeedback, setShowFeedback] = useState<boolean>(false);
  const [fbName, setFbName] = useState<string>("");
  const [fbComment, setFbComment] = useState<string>("");
  const [fbSending, setFbSending] = useState<boolean>(false);
  const isFirstRender = useRef(true);

  useEffect(() => {
    setVisitorId(getOrCreateVisitorId());
  }, []);

  const fetchVideos = useCallback(async (nextPage: number, query: string) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(nextPage),
        limit: String(PAGE_SIZE),
      });
      if (query.trim()) {
        params.set("search", query.trim());
      }
      const res = await fetch(`/api/videos?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setVideos(data.videos || []);
        setTotal(Number(data.total ?? 0));
        setPage(Number(data.page ?? nextPage));
        setTotalPages(Number(data.totalPages ?? 1));
      }
    } catch {
      // keep existing list on transient error
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const timer = setTimeout(() => {
      setActiveSearch(searchInput);
      fetchVideos(1, searchInput);
    }, 280);
    return () => clearTimeout(timer);
  }, [searchInput, fetchVideos]);

  const activeLightbox =
    lightboxIdx !== null && videos[lightboxIdx] ? videos[lightboxIdx] : null;

  // Load reactions & feedbacks for active lightbox video
  useEffect(() => {
    if (!activeLightbox || !visitorId) return;
    let cancelled = false;
    (async () => {
      try {
        const [rRes, fRes] = await Promise.all([
          fetch(
            `/api/videos/${activeLightbox.id}/reactions?visitorId=${encodeURIComponent(visitorId)}`
          ),
          fetch(`/api/videos/${activeLightbox.id}/feedback`),
        ]);
        if (cancelled) return;
        if (rRes.ok) {
          const rData = await rRes.json();
          setReactionsMap((prev) => ({ ...prev, [activeLightbox.id]: rData }));
        }
        if (fRes.ok) {
          const fData = await fRes.json();
          setFeedbacks(fData.feedbacks || []);
        }
      } catch {
        // ignore
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activeLightbox?.id, visitorId]);

  // Keyboard shortcuts in full-view lightbox
  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight" && videos.length > 0) {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev + 1) % videos.length
        );
      }
      if (e.key === "ArrowLeft" && videos.length > 0) {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev - 1 + videos.length) % videos.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIdx, videos.length]);

  const handleToggleReaction = async (videoId: number, type: string) => {
    if (!visitorId) return;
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
    if (!activeLightbox) return;
    setFbSending(true);
    try {
      const res = await fetch(`/api/videos/${activeLightbox.id}/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ authorName: fbName, comment: fbComment }),
      });
      if (res.ok) {
        const data = await res.json();
        setFeedbacks((prev) => [data.feedback, ...prev]);
        setFbName("");
        setFbComment("");
      }
    } finally {
      setFbSending(false);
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

  const activeReactions = activeLightbox
    ? reactionsMap[activeLightbox.id] || {
        counts: { LIKE: 0, LOVE: 0, FIRE: 0, WOW: 0 },
        total: 0,
        userReactions: [],
      }
    : { counts: {}, total: 0, userReactions: [] };

  return (
    <section className="relative bg-[#FAFDFB] py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Top Search & Count Bar */}
        <div className="flex flex-col gap-3 rounded-[5px] border border-[#118A36]/20 bg-white p-3 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="text-xs font-semibold text-slate-500">
            Showing{" "}
            <span className="font-extrabold text-[#118A36]">
              {total.toLocaleString()}
            </span>{" "}
            published studio videos
          </div>

          <div className="relative w-full sm:w-80">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#118A36]" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search videos by title, client, or style..."
              className="w-full rounded-[5px] border border-slate-200 bg-[#FAFDFB] py-2 pl-9 pr-8 text-xs font-medium text-[#0B2214] focus:border-[#118A36] focus:bg-white focus:outline-none"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput("")}
                aria-label="Clear video search"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Videos Grid */}
        <div className="relative mt-8 min-h-[320px]">
          {loading && (
            <div className="absolute inset-0 z-20 flex items-center justify-center rounded-[8px] bg-[#FAFDFB]/75 backdrop-blur-[2px]">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#118A36]/20 bg-white px-4 py-2 text-xs font-bold text-[#118A36] shadow-md">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading videos...
              </div>
            </div>
          )}

          {videos.length === 0 ? (
            <div className="rounded-[5px] border border-dashed border-[#118A36]/25 bg-white p-12 text-center">
              <p className="text-sm font-semibold text-slate-600">
                {activeSearch
                  ? `No videos matched "${activeSearch}".`
                  : "No video reels published yet."}
              </p>
              {activeSearch && (
                <button
                  type="button"
                  onClick={() => setSearchInput("")}
                  className="mt-4 rounded-[5px] bg-[#118A36] px-4 py-2 text-xs font-bold text-white hover:bg-[#0B5D24]"
                >
                  Show All Videos
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {videos.map((video, idx) => (
                <motion.div
                  key={video.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: (idx % 6) * 0.04 }}
                  onClick={() => {
                    setShowFeedback(false);
                    setLightboxIdx(idx);
                  }}
                  className="group flex cursor-pointer flex-col overflow-hidden rounded-[5px] border border-[#118A36]/20 bg-white shadow-[0_10px_28px_rgba(11,93,36,0.07)] transition-all duration-300 hover:-translate-y-1 hover:border-[#118A36]/55 hover:shadow-[0_18px_42px_rgba(11,93,36,0.14)]"
                >
                  {/* Video Poster with Dead-Center Play Button */}
                  <div className="relative aspect-[16/10] overflow-hidden bg-[#082414]">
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
                    <div className="absolute inset-0 bg-gradient-to-t from-[#082414]/75 via-[#082414]/15 to-transparent" />

                    {/* Top Badges */}
                    <div className="absolute left-3 right-3 top-3 flex items-center justify-between">
                      <span className="rounded-[5px] bg-white/95 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#118A36]">
                        {video.subtitle}
                      </span>
                      <span className="rounded-[5px] bg-black/60 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur">
                        {video.duration}
                      </span>
                    </div>

                    {/* Dead-Center Play Icon */}
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                      <motion.div
                        whileHover={{ scale: 1.1 }}
                        className="flex h-14 w-14 items-center justify-center rounded-full bg-white/95 text-[#118A36] shadow-xl transition group-hover:bg-[#118A36] group-hover:text-white"
                      >
                        <Play className="ml-0.5 h-5 w-5 fill-current" />
                      </motion.div>
                    </div>
                  </div>

                  {/* Card Details */}
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <div className="text-[11px] font-semibold text-slate-500">
                        {video.client}
                      </div>
                      <h3 className="mt-1 font-sans text-base font-extrabold text-[#0B2214] transition-colors group-hover:text-[#118A36]">
                        {video.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                        {video.description}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Number-Only Pagination Bar (Scalable to 1,000+ Videos) */}
        {videos.length > 0 && (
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
              studio videos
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
                    onClick={() => fetchVideos(entry, activeSearch)}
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

      {/* FULL-VIEW VIDEO LIGHTBOX WITH DETAILS, REACTIONS & FEEDBACK */}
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
                  {(page - 1) * PAGE_SIZE + (lightboxIdx ?? 0) + 1} /{" "}
                  {total.toLocaleString()}
                </span>
                <span className="text-xs font-bold uppercase tracking-wider text-[#D9F99D]">
                  {activeLightbox.subtitle}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                className="inline-flex items-center gap-1.5 rounded-[5px] border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#118A36]"
              >
                <X className="h-4 w-4" />
                Close
              </button>
            </div>

            {/* Video Stage */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative flex min-h-0 flex-1 items-center justify-center p-4 sm:px-16"
            >
              {videos.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx((prev) =>
                      prev === null
                        ? null
                        : (prev - 1 + videos.length) % videos.length
                    )
                  }
                  aria-label="Previous video"
                  className="absolute left-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-[5px] border border-white/20 bg-black/50 text-white backdrop-blur transition hover:border-[#7AC143] hover:bg-[#118A36]"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
              )}

              <video
                key={activeLightbox.id}
                src={activeLightbox.videoUrl}
                poster={activeLightbox.posterUrl || undefined}
                autoPlay
                controls
                className="max-h-full max-w-full rounded-[8px] bg-black shadow-2xl ring-1 ring-white/15"
              />

              {videos.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx((prev) =>
                      prev === null ? null : (prev + 1) % videos.length
                    )
                  }
                  aria-label="Next video"
                  className="absolute right-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-[5px] border border-white/20 bg-black/50 text-white backdrop-blur transition hover:border-[#7AC143] hover:bg-[#118A36]"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              )}
            </div>

            {/* Bottom Details + Reactions + Feedback Drawer */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="border-t border-white/10 bg-[#07170E]/95 px-5 py-4 text-white sm:px-8"
            >
              <div className="mx-auto max-w-6xl">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#7AC143]">
                      <span>Client: {activeLightbox.client}</span>
                      <span>•</span>
                      <span>Duration: {activeLightbox.duration}</span>
                    </div>
                    <h3 className="mt-0.5 font-sans text-lg font-extrabold text-white">
                      {activeLightbox.title}
                    </h3>
                    <p className="mt-1 max-w-3xl text-xs leading-relaxed text-slate-300">
                      {activeLightbox.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {REACTION_OPTIONS.map((r) => {
                      const Icon = r.icon;
                      const selected = activeReactions.userReactions.includes(r.type);
                      return (
                        <button
                          key={r.type}
                          type="button"
                          onClick={() =>
                            handleToggleReaction(activeLightbox.id, r.type)
                          }
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-[5px] px-3 py-1.5 text-xs font-bold transition",
                            selected
                              ? "bg-[#118A36] text-white ring-1 ring-[#7AC143]"
                              : "bg-white/10 text-slate-200 hover:bg-white/20"
                          )}
                        >
                          <Icon
                            className={cn("h-3.5 w-3.5", selected ? "fill-current" : "")}
                          />
                          <span>{r.label}</span>
                          <span className="rounded bg-black/30 px-1.5 py-0.5 text-[10px]">
                            {activeReactions.counts[r.type] || 0}
                          </span>
                        </button>
                      );
                    })}

                    <button
                      type="button"
                      onClick={() => setShowFeedback((p) => !p)}
                      className="inline-flex items-center gap-1.5 rounded-[5px] bg-white/15 px-3 py-1.5 text-xs font-bold text-white hover:bg-[#118A36]"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      Feedback ({feedbacks.length})
                    </button>
                  </div>
                </div>

                {showFeedback && (
                  <div className="mt-4 border-t border-white/10 pt-3">
                    <form
                      onSubmit={handleSubmitFeedback}
                      className="grid grid-cols-1 gap-2 sm:grid-cols-12"
                    >
                      <input
                        required
                        type="text"
                        value={fbName}
                        onChange={(e) => setFbName(e.target.value)}
                        placeholder="Your Name"
                        className="sm:col-span-3 rounded-[5px] border border-white/15 bg-white/10 px-3 py-1.5 text-xs text-white placeholder:text-slate-400 focus:border-[#7AC143] focus:outline-none"
                      />
                      <input
                        required
                        type="text"
                        value={fbComment}
                        onChange={(e) => setFbComment(e.target.value)}
                        placeholder="Share feedback on this video..."
                        className="sm:col-span-7 rounded-[5px] border border-white/15 bg-white/10 px-3 py-1.5 text-xs text-white placeholder:text-slate-400 focus:border-[#7AC143] focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={fbSending}
                        className="sm:col-span-2 inline-flex items-center justify-center gap-1 rounded-[5px] bg-[#118A36] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#0D722B]"
                      >
                        <Send className="h-3 w-3" />
                        {fbSending ? "Saving..." : "Post"}
                      </button>
                    </form>
                    {feedbacks.length > 0 && (
                      <div className="mt-2.5 flex max-h-24 flex-wrap gap-2 overflow-y-auto">
                        {feedbacks.map((fb) => (
                          <div
                            key={fb.id}
                            className="rounded-[5px] bg-white/10 px-3 py-1.5 text-[11px] text-slate-200"
                          >
                            <span className="font-bold text-[#D9F99D]">
                              {fb.authorName}:{" "}
                            </span>
                            {fb.comment}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

