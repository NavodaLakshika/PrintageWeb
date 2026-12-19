"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  motion,
  AnimatePresence,
  useScroll,
  useMotionValueEvent,
} from "framer-motion";
import {
  Menu,
  X,
  ArrowUpRight,
  Instagram,
  Facebook,
  MessageCircle,
  Moon,
  Sun,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { cn } from "@/lib/utils";

const NAV_SOCIALS = [
  {
    label: "Instagram",
    href: "https://instagram.com",
    icon: Instagram,
    hoverClass:
      "hover:bg-gradient-to-tr hover:from-[#F58529] hover:via-[#DD2A7B] hover:to-[#8134AF] hover:border-transparent",
  },
  {
    label: "Facebook",
    href: "https://facebook.com",
    icon: Facebook,
    hoverClass: "hover:bg-[#1877F2] hover:border-[#1877F2]",
  },
  {
    label: "WhatsApp",
    href: "https://wa.me/94771234567",
    icon: MessageCircle,
    hoverClass: "hover:bg-[#25D366] hover:border-[#25D366]",
  },
];

const NAV_LINKS = [
  { label: "Home", href: "/", id: "home" },
  { label: "About", href: "/about", id: "about" },
  { label: "Packages", href: "/packages", id: "packages" },
  { label: "Locations", href: "/locations", id: "locations" },
  { label: "Contact", href: "/contact", id: "contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const activeId =
    NAV_LINKS.find((l) =>
      l.href === "/" ? pathname === "/" : pathname?.startsWith(l.href)
    )?.id ?? "home";

  useMotionValueEvent(scrollY, "change", (latest) => {
    const previous = scrollY.getPrevious() ?? 0;
    setScrolled(latest > 24);

    if (mobileOpen) {
      setHidden(false);
      return;
    }

    if (latest > previous && latest > 80) {
      setHidden(true);
    } else if (latest < previous || latest <= 80) {
      setHidden(false);
    }
  });

  const highlightedId = hoveredId ?? activeId;

  return (
    <>
    <motion.header
      variants={{
        visible: { y: 0 },
        hidden: { y: "-100%" },
      }}
      initial="visible"
      animate={hidden ? "hidden" : "visible"}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "fixed top-0 left-0 right-0 z-50 w-full bg-[#118A36] transition-shadow duration-300",
        scrolled ? "shadow-[0_8px_28px_rgba(8,61,24,0.25)]" : "border-b border-white/10"
      )}
    >
      <nav className="relative flex w-full items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        {/* Clean White Printage DIGITAL Logo */}
        <BrandLogo size="sm" variant="white" />

        {/* Mathematically Dead-Center Navigation Capsule */}
        <div
          onMouseLeave={() => setHoveredId(null)}
          className="hidden md:flex md:absolute md:left-1/2 md:-translate-x-1/2 items-center gap-1 rounded-full bg-[#0C6E2A]/80 p-1.5 ring-1 ring-white/20 shadow-inner backdrop-blur-md"
        >
          {NAV_LINKS.map((item) => {
            const isHighlighted = highlightedId === item.id;

            return (
              <Link
                key={item.id}
                href={item.href}
                onMouseEnter={() => setHoveredId(item.id)}
                className={cn(
                  "group relative flex items-center rounded-full px-5 py-1.5 text-sm font-semibold transition-colors duration-200",
                  isHighlighted ? "text-[#118A36]" : "text-white/90 hover:text-white"
                )}
              >
                {isHighlighted && (
                  <motion.span
                    layoutId="navActiveCapsule"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-white shadow-[0_4px_14px_rgba(6,46,18,0.22)]"
                  />
                )}

                <span className="relative z-10 block h-5 overflow-hidden leading-5">
                  <span className="block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full">
                    {item.label}
                  </span>
                  <span
                    aria-hidden
                    className="block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full"
                  >
                    {item.label}
                  </span>
                </span>
              </Link>
            );
          })}
        </div>

        {/* Clean Desktop Actions + Instagram, Facebook, WhatsApp + Always-Visible Toggle Menu */}
        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-3.5">
            {/* Quick Contact Phone (XL screens) */}
            <a
              href="tel:+94771234567"
              className="hidden xl:inline-block text-xs font-bold tracking-wide text-emerald-50/95 transition hover:text-[#D9F99D]"
            >
              +94 77 123 4567
            </a>

            {/* Social Icons with Real Brand Hover Colors */}
            <div className="hidden lg:flex items-center gap-1.5 border-l border-white/20 pl-3">
              {NAV_SOCIALS.map((s) => {
                const Icon = s.icon;
                return (
                  <motion.a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    whileHover={{ y: -2, scale: 1.08 }}
                    whileTap={{ scale: 0.94 }}
                    className={cn(
                      "flex h-7 w-7 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-all duration-200",
                      s.hoverClass
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </motion.a>
                );
              })}
            </div>
          </div>

          {/* Compact Dark Mode Toggle matching social icon size (h-7 w-7) */}
          <ThemeToggle
            className="h-7 w-7 border border-white/25 bg-white/10 text-white transition hover:bg-white hover:text-[#118A36]"
            iconClassName="h-3.5 w-3.5"
          />

          {/* Always-Visible Menu Drawer Toggle Button (Desktop + Mobile) */}
          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle Menu Drawer"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition hover:bg-white hover:text-[#118A36]"
          >
            <AnimatePresence mode="wait" initial={false}>
              {mobileOpen ? (
                <motion.span
                  key="close"
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.18 }}
                >
                  <X className="h-5 w-5" />
                </motion.span>
              ) : (
                <motion.span
                  key="menu"
                  initial={{ rotate: 90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: -90, opacity: 0 }}
                  transition={{ duration: 0.18 }}
                >
                  <Menu className="h-5 w-5" />
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </nav>
    </motion.header>

      {/* Slide-Over Full Studio Menu Drawer (Works on Desktop & Mobile) */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-[70] h-screen w-screen bg-slate-900/50 backdrop-blur-sm"
            />

            {/* Right Slide-Over Drawer Panel (Simple, Clean & Professional White) */}
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="fixed right-0 top-0 z-[80] flex h-screen w-[86vw] max-w-[360px] flex-col justify-between border-l border-slate-200/80 bg-white p-6 text-slate-800 shadow-[0_24px_70px_rgba(11,34,20,0.2)]"
            >
              <div className="flex-1 overflow-y-auto pr-1">
                {/* Drawer Header */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-5">
                  <BrandLogo size="sm" variant="default" />
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close drawer"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-[#118A36] hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Navigation Links */}
                <div className="mt-6 flex flex-col gap-1">
                  <span className="px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
                    Navigation
                  </span>
                  {NAV_LINKS.map((item, idx) => (
                    <motion.div
                      key={item.href}
                      initial={{ opacity: 0, x: 16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.05 + idx * 0.04 }}
                    >
                      <Link
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                          "flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-bold transition",
                          activeId === item.id
                            ? "bg-[#EBF7E3] text-[#118A36]"
                            : "text-slate-700 hover:bg-slate-50 hover:text-[#118A36]"
                        )}
                      >
                        {item.label}
                        <ArrowUpRight className="h-4 w-4 opacity-50" />
                      </Link>
                    </motion.div>
                  ))}
                </div>

                {/* Core Services Quick Chips */}
                <div className="mt-5">
                  <span className="px-1 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
                    What We Craft
                  </span>
                  <div className="mt-2.5 grid grid-cols-2 gap-2">
                    {[
                      "Brand Identity",
                      "Print & Packaging",
                      "3D & Motion",
                      "Social Campaigns",
                    ].map((svc) => (
                      <Link
                        key={svc}
                        href="/packages"
                        onClick={() => setMobileOpen(false)}
                        className="rounded-lg border border-slate-200/80 bg-[#FAFDFB] px-3 py-2 text-[11px] font-bold text-slate-700 transition hover:border-[#118A36] hover:bg-[#EBF7E3] hover:text-[#118A36]"
                      >
                        {svc}
                      </Link>
                    ))}
                  </div>
                </div>

                {/* Clean Studio Details Card */}
                <div className="mt-5 rounded-xl border border-slate-200/80 border-l-[3.5px] border-l-[#118A36] bg-[#FAFDFB] p-4 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#118A36]">
                      Printage Studio
                    </span>
                    <span className="rounded-full bg-[#EBF7E3] px-2 py-0.5 text-[9px] font-bold text-[#118A36]">
                      24h Response
                    </span>
                  </div>
                  <div className="mt-2.5 space-y-1.5 text-slate-600">
                    <div>
                      <span className="text-[10px] font-semibold uppercase text-slate-400">
                        Phone:{" "}
                      </span>
                      <a
                        href="tel:+94771234567"
                        className="font-bold text-slate-900 transition hover:text-[#118A36]"
                      >
                        +94 77 123 4567
                      </a>
                    </div>
                    <div>
                      <span className="text-[10px] font-semibold uppercase text-slate-400">
                        Email:{" "}
                      </span>
                      <a
                        href="mailto:hello@printage.studio"
                        className="font-semibold text-slate-800 transition hover:text-[#118A36]"
                      >
                        hello@printage.studio
                      </a>
                    </div>
                    <div>
                      <span className="text-[10px] font-semibold uppercase text-slate-400">
                        Location:{" "}
                      </span>
                      <span className="font-medium text-slate-700">
                        Colombo, Sri Lanka • Global
                      </span>
                    </div>
                    <div className="text-slate-500">Mon – Sat: 9:00 AM – 6:00 PM</div>
                  </div>

                  {/* Mini Studio Stats */}
                  <div className="mt-3.5 grid grid-cols-3 gap-2 border-t border-slate-200/70 pt-3 text-center">
                    <div>
                      <div className="text-sm font-extrabold text-slate-900">180+</div>
                      <div className="text-[9px] font-semibold text-slate-400">Brands</div>
                    </div>
                    <div>
                      <div className="text-sm font-extrabold text-slate-900">42</div>
                      <div className="text-[9px] font-semibold text-slate-400">Awards</div>
                    </div>
                    <div>
                      <div className="text-sm font-extrabold text-slate-900">300</div>
                      <div className="text-[9px] font-semibold text-slate-400">DPI Print</div>
                    </div>
                  </div>

                  {/* Social Links inside Drawer (Real Brand Colors on Hover) */}
                  <div className="mt-3.5 flex items-center gap-2 border-t border-slate-200/70 pt-3">
                    {NAV_SOCIALS.map((s) => {
                      const Icon = s.icon;
                      return (
                        <a
                          key={s.label}
                          href={s.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={s.label}
                          className={cn(
                            "flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:text-white",
                            s.hoverClass
                          )}
                        >
                          <Icon className="h-3.5 w-3.5" />
                        </a>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Drawer Footer Actions */}
              <div className="space-y-2.5 border-t border-slate-100 pt-5">
                <div className="flex items-center justify-between rounded-full border border-slate-200 bg-[#FAFDFB] px-4 py-2 text-xs font-bold text-slate-700">
                  <span className="inline-flex items-center gap-2">
                    <Moon className="h-3.5 w-3.5 text-[#118A36] dark:hidden" />
                    <Sun className="hidden h-3.5 w-3.5 text-[#118A36] dark:block" />
                    Dark Mode
                  </span>
                  <ThemeToggle className="h-8 w-8 border border-slate-200 bg-white text-[#118A36] shadow-sm hover:border-[#118A36] hover:text-[#118A36]" />
                </div>
                <Link
                  href="/contact"
                  onClick={() => setMobileOpen(false)}
                  className="flex w-full items-center justify-center gap-1.5 rounded-full bg-[#118A36] py-3 text-sm font-bold text-white shadow-[0_10px_24px_rgba(17,138,54,0.28)] transition hover:bg-[#0D722B]"
                >
                  Start a Project
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex w-full items-center justify-center rounded-full border border-slate-200 bg-white py-2.5 text-xs font-bold text-slate-700 transition hover:border-[#118A36] hover:text-[#118A36]"
                >
                  Studio Admin Login
                </Link>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
