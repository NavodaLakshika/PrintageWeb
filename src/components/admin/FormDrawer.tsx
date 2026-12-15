"use client";

import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

interface FormDrawerProps {
  open: boolean;
  title: string;
  subtitle?: string;
  badge?: string;
  onClose: () => void;
  children: React.ReactNode;
}

/**
 * Unique, Simple & Professional Printage Slide-Over Master Form Drawer
 * Keeps list pages clean and no-scroll while giving every entry form an executive layout.
 */
export function FormDrawer({
  open,
  title,
  subtitle,
  badge = "MASTER ENTRY FORM",
  onClose,
  children,
}: FormDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 z-[95] bg-[#0F172A]/40 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 340, damping: 32 }}
            className="fixed bottom-0 right-0 top-0 z-[105] flex w-full max-w-[560px] flex-col bg-white shadow-[-20px_0_60px_rgba(15,23,42,0.2)]"
          >
            {/* Branded Printage Drawer Header */}
            <div className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-r from-[#0B5D24] via-[#118A36] to-[#0D722B] px-6 py-4 text-white">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="inline-block rounded-[4px] bg-white/15 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#D9F99D]">
                    {badge}
                  </span>
                  <h3 className="mt-1.5 font-sans text-lg font-extrabold leading-tight">
                    {title}
                  </h3>
                  {subtitle && (
                    <p className="mt-0.5 text-xs text-emerald-100/90">
                      {subtitle}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close form drawer"
                  className="rounded-[6px] bg-white/15 p-1.5 text-white transition hover:bg-white/25"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Clean Scrollable Form Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

