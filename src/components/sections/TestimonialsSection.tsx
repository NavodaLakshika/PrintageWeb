"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Star, PenLine } from "lucide-react";
import type { TestimonialDTO } from "@/lib/data";
import { DEMO_TESTIMONIALS } from "@/lib/demo-data";
import { Reveal } from "@/components/animations/Reveal";

interface TestimonialsSectionProps {
  testimonials: TestimonialDTO[];
}

export function TestimonialsSection({ testimonials }: TestimonialsSectionProps) {
  const displayTestimonials =
    testimonials.length > 0 ? testimonials : DEMO_TESTIMONIALS;
  return (
    <section
      id="testimonials"
      className="relative overflow-hidden bg-white py-16 sm:py-20"
    >
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        {/* Centered Header + Write a Review Link to /reviews */}
        <Reveal>
          <div className="flex flex-col items-center text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3.5 py-1 text-[11px] font-bold tracking-wide text-[#1D2B4F]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#118A36]" />
              Client Reviews
            </div>

            <h2 className="mt-3 font-sans text-3xl font-black tracking-tight text-[#0F172A] sm:text-5xl">
              What Our{" "}
              <span className="text-[#1D2B4F]">Clients Experience?</span>
            </h2>

            <p className="mt-2.5 max-w-lg text-xs leading-relaxed text-slate-500 sm:text-sm">
              Verified stories from founders and brands who trusted Printage
              DIGITAL. Worked with us recently? Share your experience with us.
            </p>

            <Link
              href="/reviews"
              className="mt-5 inline-flex items-center gap-2 rounded-[5px] bg-[#1D2B4F] px-5 py-2.5 text-xs font-extrabold uppercase tracking-[0.1em] text-white shadow-sm transition hover:bg-[#118A36]"
            >
              <PenLine className="h-3.5 w-3.5" />
              Write a Review
            </Link>
          </div>
        </Reveal>

        {/* Review Cards Grid */}
        {displayTestimonials.length === 0 ? (
          <div className="mt-14 rounded-[12px] border border-dashed border-[#118A36]/30 bg-white p-10 text-center text-sm font-medium text-slate-500 shadow-sm">
            No published reviews yet. Click &ldquo;Write a Review&rdquo; above to
            be the first!
          </div>
        ) : (
          <div className="mt-16 grid grid-cols-1 gap-x-7 gap-y-16 md:grid-cols-3">
            {displayTestimonials.map((t, idx) => {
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
                <Reveal key={t.id} delay={idx * 0.08}>
                  <motion.div
                    whileHover={{ y: -6 }}
                    transition={{ type: "spring", stiffness: 300, damping: 24 }}
                    className="group relative flex h-full flex-col justify-between rounded-[12px] border border-slate-200 bg-white px-6 pb-10 pt-12 shadow-[0_10px_28px_rgba(15,23,42,0.06)] transition-all duration-300 hover:border-[#1D2B4F]/40 hover:shadow-[0_18px_42px_rgba(15,23,42,0.11)]"
                  >
                    {/* Top-Center Overlapping Circular Avatar (Real Photo or Monogram) */}
                    <div className="absolute -top-10 left-1/2 z-20 -translate-x-1/2">
                      <div className="rounded-full bg-white p-1.5 shadow-sm ring-1 ring-slate-200">
                        <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-[#1D2B4F] font-sans text-lg font-black tracking-wide text-white transition-transform duration-300 group-hover:scale-105">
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

                    {/* Client Name & Role */}
                    <div className="relative z-10 text-center">
                      <h3 className="font-sans text-lg font-extrabold tracking-tight text-[#0F172A]">
                        {t.clientName}
                      </h3>
                      <p className="mt-0.5 text-xs font-semibold text-slate-500">
                        {t.role}
                        {t.company ? ` • ${t.company}` : ""}
                      </p>
                    </div>

                    {/* Quote Body with Subtle Slate Quote Marks */}
                    <div className="relative z-10 my-5 flex flex-1 items-center justify-center px-5">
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

                    {/* Bottom-Center 5-Star Pill (Printage Navy + Warm Gold Stars) */}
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
                </Reveal>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
