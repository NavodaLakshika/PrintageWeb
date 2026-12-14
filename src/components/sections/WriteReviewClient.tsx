"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Star, Send, CheckCircle2, ArrowLeft, Upload, X } from "lucide-react";
import type { TestimonialDTO } from "@/lib/data";
import { cn } from "@/lib/utils";

interface WriteReviewClientProps {
  publishedReviews: TestimonialDTO[];
}

export function WriteReviewClient({
  publishedReviews,
}: WriteReviewClientProps) {
  const [clientName, setClientName] = useState("");
  const [role, setRole] = useState("");
  const [company, setCompany] = useState("");
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [quote, setQuote] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    setErrorMsg(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/testimonials/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not upload photo.");
      setAvatarUrl(data.url);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Photo upload failed.");
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await fetch("/api/testimonials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientName,
          role: role.trim() || "Verified Client",
          company: company.trim() || "Printage Client",
          rating,
          quote,
          avatarUrl: avatarUrl.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Could not submit your review.");
        return;
      }

      setSuccessMsg(
        data.message ||
          "Thank you! Your review has been submitted and is awaiting studio approval."
      );
      setClientName("");
      setRole("");
      setCompany("");
      setRating(5);
      setQuote("");
      setAvatarUrl("");
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="relative bg-[#FAFDFB] py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Centered Review Submission Card */}
        <div className="mx-auto max-w-2xl">
          <form
            onSubmit={handleSubmit}
            className="rounded-[8px] border border-[#118A36]/25 border-t-[4px] border-t-[#118A36] bg-white p-6 shadow-[0_16px_42px_rgba(11,93,36,0.09)] sm:p-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h2 className="font-sans text-lg font-extrabold text-[#0B2214]">
                  Submit Your Review
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Your review will be published on Printage DIGITAL once
                  approved by our studio team.
                </p>
              </div>

              {/* Interactive 1-5 Star Selector */}
              <div className="flex items-center gap-1 rounded-[5px] bg-[#EBF7E3] px-3 py-2">
                {[1, 2, 3, 4, 5].map((star) => {
                  const active = (hoverRating ?? rating) >= star;
                  return (
                    <button
                      key={star}
                      type="button"
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(null)}
                      onClick={() => setRating(star)}
                      aria-label={`Rate ${star} out of 5 stars`}
                      className="p-0.5 transition-transform hover:scale-115"
                    >
                      <Star
                        className={cn(
                          "h-5 w-5 transition-colors",
                          active
                            ? "fill-[#118A36] text-[#118A36]"
                            : "text-slate-300"
                        )}
                      />
                    </button>
                  );
                })}
                <span className="ml-1.5 text-xs font-extrabold text-[#0B5D24]">
                  {hoverRating ?? rating}.0
                </span>
              </div>
            </div>

            {successMsg && (
              <div className="mt-5 flex items-center gap-2.5 rounded-[5px] border border-[#118A36]/30 bg-[#EBF7E3] px-4 py-3 text-xs font-bold text-[#0B5D24]">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#118A36]" />
                <span>{successMsg}</span>
              </div>
            )}

            {errorMsg && (
              <div className="mt-5 rounded-[5px] border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700">
                {errorMsg}
              </div>
            )}

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Centered Profile Photo Upload Preview */}
              <div className="flex flex-col items-center gap-3 rounded-[6px] border border-dashed border-slate-200 bg-[#FAFDFB] p-4 sm:col-span-2">
                <div className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-[#1D2B4F] font-sans text-xl font-black text-white shadow-sm ring-2 ring-white">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt="Profile preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    (clientName
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase() || "YOU")
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-[5px] border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-[#1D2B4F] shadow-sm transition hover:border-[#118A36] hover:text-[#118A36]">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingPhoto ? "Uploading..." : "Upload Your Photo"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>
                  {avatarUrl && (
                    <button
                      type="button"
                      onClick={() => setAvatarUrl("")}
                      className="inline-flex items-center gap-1 rounded-[5px] border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-100"
                    >
                      <X className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  )}
                </div>
                <span className="text-[11px] text-slate-400">
                  Optional • Shown in the top-center circle of your review card
                </span>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  Full Name *
                </label>
                <input
                  required
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="e.g. Kasun Perera"
                  className="w-full rounded-[5px] border border-slate-200 bg-[#FAFDFB] px-4 py-2.5 text-sm font-medium text-[#0B2214] focus:border-[#118A36] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  Your Role
                </label>
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="e.g. Founder, Marketing Lead"
                  className="w-full rounded-[5px] border border-slate-200 bg-[#FAFDFB] px-4 py-2.5 text-sm font-medium text-[#0B2214] focus:border-[#118A36] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  Company / Brand
                </label>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g. Barista / Studio Client"
                  className="w-full rounded-[5px] border border-slate-200 bg-[#FAFDFB] px-4 py-2.5 text-sm font-medium text-[#0B2214] focus:border-[#118A36] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  Your Review *
                </label>
                <textarea
                  required
                  rows={4}
                  value={quote}
                  onChange={(e) => setQuote(e.target.value)}
                  placeholder="Share how our design, packaging, motion, or print team helped your brand..."
                  className="w-full rounded-[5px] border border-slate-200 bg-[#FAFDFB] px-4 py-2.5 text-sm font-medium text-[#0B2214] focus:border-[#118A36] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 transition hover:text-[#118A36]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Home
              </Link>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-[5px] bg-[#118A36] px-6 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-[0_8px_20px_rgba(17,138,54,0.26)] transition hover:bg-[#0B5D24] disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" />
                {submitting ? "Submitting..." : "Submit Review"}
              </button>
            </div>
          </form>
        </div>

        {/* All Published Reviews Below */}
        {publishedReviews.length > 0 && (
          <div className="mt-20">
            <div className="border-b border-[#118A36]/12 pb-4">
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#118A36]">
                Verified Testimonials
              </span>
              <h2 className="mt-1 font-sans text-2xl font-extrabold text-[#0B2214]">
                Published Client Reviews ({publishedReviews.length})
              </h2>
            </div>

            <div className="mt-14 grid grid-cols-1 gap-x-7 gap-y-16 md:grid-cols-3">
              {publishedReviews.map((t) => {
                const initials = t.clientName
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase();
                const hasPhoto =
                  Boolean(t.avatarBg) &&
                  (t.avatarBg.startsWith("/") || t.avatarBg.startsWith("http"));

                return (
                  <motion.div
                    key={t.id}
                    whileHover={{ y: -5 }}
                    transition={{ type: "spring", stiffness: 300, damping: 24 }}
                    className="group relative flex h-full flex-col justify-between rounded-[12px] border border-slate-200 bg-white px-6 pb-10 pt-12 shadow-[0_10px_28px_rgba(15,23,42,0.06)] transition-all duration-300 hover:border-[#1D2B4F]/40 hover:shadow-[0_18px_42px_rgba(15,23,42,0.11)]"
                  >
                    <div className="absolute -top-10 left-1/2 z-20 -translate-x-1/2">
                      <div className="rounded-full bg-white p-1.5 shadow-sm ring-1 ring-slate-200">
                        <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-[#1D2B4F] font-sans text-lg font-black tracking-wide text-white">
                          {hasPhoto ? (
                            <img
                              src={t.avatarBg}
                              alt={t.clientName}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            initials
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="text-center">
                      <h3 className="font-sans text-lg font-extrabold tracking-tight text-[#0F172A]">
                        {t.clientName}
                      </h3>
                      <p className="mt-0.5 text-xs font-semibold text-slate-500">
                        {t.role}
                        {t.company ? ` • ${t.company}` : ""}
                      </p>
                    </div>

                    <div className="relative my-5 flex flex-1 items-center justify-center px-5">
                      <span
                        aria-hidden="true"
                        className="absolute -left-1 -top-2 select-none font-serif text-5xl font-black leading-none text-slate-200"
                      >
                        &ldquo;
                      </span>
                      <p className="text-center text-xs font-medium leading-relaxed text-slate-600 sm:text-[13px]">
                        {t.quote}
                      </p>
                      <span
                        aria-hidden="true"
                        className="absolute -bottom-5 -right-1 select-none font-serif text-5xl font-black leading-none text-slate-200"
                      >
                        &rdquo;
                      </span>
                    </div>

                    <div className="absolute -bottom-4 left-1/2 z-20 -translate-x-1/2">
                      <div className="inline-flex items-center gap-1.5 rounded-full bg-[#1D2B4F] px-5 py-1.5 shadow-md ring-2 ring-white">
                        {Array.from({ length: t.rating }).map((_, i) => (
                          <Star
                            key={i}
                            className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                          />
                        ))}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

