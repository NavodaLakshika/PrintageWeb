"use client";

import React from "react";
import { motion } from "framer-motion";
import { Reveal } from "@/components/animations/Reveal";

const STEPS = [
  {
    number: "01",
    phase: "Phase 01",
    title: "Discovery & Strategy",
    description:
      "We dissect your audience, competitors, and visual positioning to establish an unmistakable creative direction.",
    deliverable: "Creative Brief & Brand Audit",
  },
  {
    number: "02",
    phase: "Phase 02",
    title: "Concept & Visual Alchemy",
    description:
      "Bold moodboards, typography pairings, color spectra, and interactive 3D prototypes that bring the vision to life.",
    deliverable: "Concepts & 3D Mockups",
  },
  {
    number: "03",
    phase: "Phase 03",
    title: "Precision Craft & Motion",
    description:
      "Every curve, CMYK separation, foil mask, and motion easing curve is refined to obsessive studio standards.",
    deliverable: "CMYK Proofs & Motion Polish",
  },
  {
    number: "04",
    phase: "Phase 04",
    title: "Press-Ready & Launch",
    description:
      "You receive organized source files, print-ready PDFs, brand guidelines, and web/social launch kits ready to scale.",
    deliverable: "Print-Ready & Digital Kits",
  },
];

export function ProcessSection() {
  return (
    <section
      id="process"
      className="relative overflow-hidden border-y border-slate-200/70 bg-[#F8FAFC] py-16 sm:py-20"
    >
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        {/* Clean Neutral Header with Subtle Green Accent */}
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-slate-200/70 px-3.5 py-1 text-[11px] font-bold tracking-wide text-[#1D2B4F]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#118A36]" />
                How We Work
              </div>
              <h2 className="mt-3 font-sans text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl">
                From Spark to{" "}
                <span className="text-[#118A36]">Iconic Launch</span>
              </h2>
            </div>
            <p className="max-w-sm text-xs leading-relaxed text-slate-500 sm:text-sm">
              A sharp four-stage studio workflow engineered for speed, print
              precision, and unmistakable brand impact.
            </p>
          </div>
        </Reveal>

        {/* Connected 4-Step Architectural Cards (Clean Slate + Printage Navy + Subtle Green Accent) */}
        <div className="relative mt-12">
          {/* Desktop Horizontal Connecting Rail */}
          <div
            aria-hidden
            className="pointer-events-none absolute left-8 right-8 top-0 hidden h-[2px] bg-slate-200 lg:block"
          />

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, idx) => (
              <Reveal key={step.number} delay={idx * 0.07}>
                <motion.div
                  whileHover={{ y: -5 }}
                  transition={{ type: "spring", stiffness: 320, damping: 24 }}
                  className="group relative flex h-full flex-col justify-between rounded-[5px] border border-slate-200 bg-white px-5 pb-5 pt-7 shadow-[0_8px_24px_rgba(15,23,42,0.05)] transition-all duration-300 hover:border-[#1D2B4F]/40 hover:shadow-[0_16px_38px_rgba(15,23,42,0.1)]"
                >
                  {/* Overlapping Top Step Pill in Printage Navy */}
                  <div className="absolute -top-3.5 left-5 flex items-center gap-2">
                    <span className="inline-flex items-center justify-center rounded-[5px] bg-[#1D2B4F] px-3 py-1 font-sans text-[11px] font-extrabold tracking-[0.12em] text-white shadow-sm ring-2 ring-white transition-colors duration-300 group-hover:bg-[#118A36]">
                      STEP {step.number}
                    </span>
                  </div>

                  {/* Watermark Step Index */}
                  <span className="pointer-events-none absolute right-4 top-3 font-sans text-3xl font-black tracking-tight text-slate-100 transition-colors duration-300 group-hover:text-slate-200">
                    {step.number}
                  </span>

                  <div>
                    <h3 className="mt-2 font-sans text-base font-extrabold leading-snug text-[#0F172A] transition-colors group-hover:text-[#118A36]">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">
                      {step.description}
                    </p>
                  </div>

                  {/* Clean Bottom Deliverable Footer */}
                  <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-3">
                    <svg
                      viewBox="0 0 10 10"
                      className="h-2 w-2 shrink-0 fill-[#118A36] transition-transform duration-200 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    >
                      <polygon points="2,1 9,5 2,9" />
                    </svg>
                    <span className="text-[11px] font-bold text-[#1D2B4F]">
                      {step.deliverable}
                    </span>
                  </div>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
