"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Send, CheckCircle2, Sparkles, Mail, MapPin, Clock, User, Phone, Building2 } from "lucide-react";
import { Reveal } from "@/components/animations/Reveal";
import { MagneticButton } from "@/components/animations/MagneticButton";
import { cn } from "@/lib/utils";

const SERVICE_OPTIONS = [
  "Brand Identity",
  "Print & Packaging",
  "Motion & 3D",
  "Social Campaign",
  "Full Studio Retainer",
];

const BUDGET_OPTIONS = ["Under $1k", "$1k – $3k", "$3k – $7k", "$7k+"];

export function ContactSection() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    serviceType: "Brand Identity",
    budget: "$1k – $3k",
    timeline: "2–4 Weeks",
    message: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not submit your inquiry.");
      }
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="relative bg-[#F1F5F2] py-24 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          {/* Left Printage Green Organic-Wave Info Panel (Matches Login Welcome Panel!) */}
          <div className="lg:col-span-5">
            <Reveal className="h-full">
              <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-[#0D752C] via-[#118A36] to-[#084D1D] p-8 text-white shadow-[0_24px_65px_rgba(11,93,36,0.28)] sm:p-9">
                <svg
                  aria-hidden
                  viewBox="0 0 500 600"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                >
                  <path
                    d="M 80,-20 C 120,160 280,250 430,200 C 490,180 510,90 520,-20 Z"
                    fill="#7AC143"
                    fillOpacity="0.22"
                  />
                  <path
                    d="M -20,460 C 90,340 240,360 360,440 C 430,485 480,475 520,430 L 520,620 L -20,620 Z"
                    fill="#074218"
                    fillOpacity="0.55"
                  />
                </svg>

                <div className="relative z-10">
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#A3E635]">
                    <Sparkles className="h-3.5 w-3.5" /> Start a Project
                  </span>
                  <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                    Let&rsquo;s Make Something Unforgettable
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-emerald-50/90">
                    Tell us about your brand, packaging, or campaign vision. We respond to
                    every brief within 24 hours with a tailored roadmap and quote.
                  </p>
                </div>

                <div className="relative z-10 mt-8 space-y-3.5">
                  <div className="flex items-center gap-3.5 rounded-xl border border-white/20 bg-white/10 p-3.5 backdrop-blur-md">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/20">
                      <Mail className="h-4 w-4 text-white" />
                    </div>
                    <div>
                      <div className="text-[11px] text-emerald-100/80">Direct Studio Email</div>
                      <div className="text-sm font-bold text-white">hello@printage.studio</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3.5 rounded-xl border border-white/20 bg-white/10 p-3.5 backdrop-blur-md">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/20">
                      <MapPin className="h-4 w-4 text-white" />
                    </div>
                    <div>
                      <div className="text-[11px] text-emerald-100/80">Studio Presence</div>
                      <div className="text-sm font-bold text-white">Colombo • Global Remote</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3.5 rounded-xl border border-white/20 bg-white/10 p-3.5 backdrop-blur-md">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#7AC143]">
                      <Clock className="h-4 w-4 text-[#062911]" />
                    </div>
                    <div>
                      <div className="text-[11px] text-emerald-100/80">Availability</div>
                      <div className="text-sm font-bold text-white">
                        Accepting New Projects Now
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Right Crisp White Elevated Brief Form (Matches Login Input Style!) */}
          <div className="lg:col-span-7">
            <Reveal delay={0.1} className="h-full">
              <div className="h-full rounded-2xl bg-white p-6 shadow-[0_24px_65px_rgba(11,93,36,0.12)] sm:p-9">
                {submitted ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="py-14 text-center"
                  >
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#118A36] to-[#7AC143] shadow-[0_12px_30px_rgba(17,138,54,0.35)]">
                      <CheckCircle2 className="h-8 w-8 text-white" />
                    </div>
                    <h3 className="mt-6 font-display text-3xl font-extrabold text-slate-900">
                      Brief Received!
                    </h3>
                    <p className="mx-auto mt-3 max-w-md text-sm text-slate-600">
                      Thank you, <span className="font-bold text-slate-900">{form.name}</span>.
                      Our creative director has received your project brief and will reach
                      out within 24 hours.
                    </p>
                    <button
                      onClick={() => {
                        setSubmitted(false);
                        setForm({
                          ...form,
                          name: "",
                          email: "",
                          phone: "",
                          company: "",
                          message: "",
                        });
                      }}
                      className="mt-8 rounded-lg border border-[#118A36]/25 bg-[#118A36]/5 px-6 py-2.5 text-sm font-bold text-[#118A36] hover:bg-[#118A36]/10"
                    >
                      Send Another Inquiry
                    </button>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        What are we creating?
                      </label>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {SERVICE_OPTIONS.map((option) => (
                          <button
                            key={option}
                            type="button"
                            onClick={() => setForm({ ...form, serviceType: option })}
                            className={cn(
                              "rounded-lg px-3.5 py-2 text-xs font-bold transition-all",
                              form.serviceType === option
                                ? "bg-[#118A36] text-white shadow-[0_6px_16px_rgba(17,138,54,0.28)]"
                                : "border border-slate-200 bg-[#F8FAF8] text-slate-600 hover:border-[#118A36]/40 hover:text-[#118A36]"
                            )}
                          >
                            {option}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Estimated Budget
                      </label>
                      <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                        {BUDGET_OPTIONS.map((b) => (
                          <button
                            key={b}
                            type="button"
                            onClick={() => setForm({ ...form, budget: b })}
                            className={cn(
                              "rounded-lg py-2.5 text-xs font-bold transition-all",
                              form.budget === b
                                ? "bg-[#7AC143] text-[#062911] shadow-sm"
                                : "border border-slate-200 bg-[#F8FAF8] text-slate-600 hover:border-[#118A36]/40"
                            )}
                          >
                            {b}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Login-Style Left-Accent-Bar Inputs */}
                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      <div className="flex items-center overflow-hidden rounded-lg border border-slate-200 border-l-[3.5px] border-l-[#118A36] bg-white shadow-sm focus-within:border-l-[#7AC143]">
                        <div className="flex h-11 w-10 shrink-0 items-center justify-center text-slate-400">
                          <User className="h-4 w-4" />
                        </div>
                        <input
                          required
                          type="text"
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                          placeholder="Your Name *"
                          className="h-11 w-full bg-transparent px-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                        />
                      </div>

                      <div className="flex items-center overflow-hidden rounded-lg border border-slate-200 border-l-[3.5px] border-l-[#118A36] bg-white shadow-sm focus-within:border-l-[#7AC143]">
                        <div className="flex h-11 w-10 shrink-0 items-center justify-center text-slate-400">
                          <Mail className="h-4 w-4" />
                        </div>
                        <input
                          required
                          type="email"
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                          placeholder="Email Address *"
                          className="h-11 w-full bg-transparent px-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                        />
                      </div>

                      <div className="flex items-center overflow-hidden rounded-lg border border-slate-200 border-l-[3.5px] border-l-[#118A36] bg-white shadow-sm focus-within:border-l-[#7AC143]">
                        <div className="flex h-11 w-10 shrink-0 items-center justify-center text-slate-400">
                          <Building2 className="h-4 w-4" />
                        </div>
                        <input
                          type="text"
                          value={form.company}
                          onChange={(e) => setForm({ ...form, company: e.target.value })}
                          placeholder="Company / Brand"
                          className="h-11 w-full bg-transparent px-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                        />
                      </div>

                      <div className="flex items-center overflow-hidden rounded-lg border border-slate-200 border-l-[3.5px] border-l-[#118A36] bg-white shadow-sm focus-within:border-l-[#7AC143]">
                        <div className="flex h-11 w-10 shrink-0 items-center justify-center text-slate-400">
                          <Phone className="h-4 w-4" />
                        </div>
                        <input
                          type="text"
                          value={form.phone}
                          onChange={(e) => setForm({ ...form, phone: e.target.value })}
                          placeholder="Phone / WhatsApp"
                          className="h-11 w-full bg-transparent px-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                        />
                      </div>
                    </div>

                    <textarea
                      required
                      rows={4}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Tell us about your deliverables, goals, and launch date..."
                      className="w-full rounded-lg border border-slate-200 border-l-[3.5px] border-l-[#118A36] bg-white px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 shadow-sm focus:border-l-[#7AC143] focus:outline-none"
                    />

                    {error && (
                      <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-600">
                        {error}
                      </div>
                    )}

                    <MagneticButton
                      type="submit"
                      disabled={submitting}
                      className="w-full gap-2 rounded-lg bg-gradient-to-r from-[#118A36] to-[#16A34A] px-7 py-4 text-sm font-bold uppercase tracking-wider text-white shadow-[0_12px_28px_rgba(17,138,54,0.32)] transition hover:from-[#0E752C] hover:to-[#118A36] disabled:opacity-60"
                    >
                      {submitting ? "Sending Brief..." : "Submit Project Brief"}
                      <Send className="h-4 w-4" />
                    </MagneticButton>
                  </form>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
