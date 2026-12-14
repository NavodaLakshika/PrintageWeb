"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Copy, Check, ArrowUpRight } from "lucide-react";
import type { PromotionDTO } from "@/lib/data";

interface PromoModalProps {
  promo: PromotionDTO | null;
}

export function PromoModal({ promo }: PromoModalProps) {
  const [open, setOpen] = useState(false);
  const [hasShownOnce, setHasShownOnce] = useState(false);
  const [copied, setCopied] = useState(false);

  // Initial slide-in shortly after page load
  useEffect(() => {
    if (!promo || !promo.active) return;
    const initialTimer = setTimeout(() => {
      setOpen(true);
      setHasShownOnce(true);
    }, 750);
    return () => clearTimeout(initialTimer);
  }, [promo]);

  // Cycle: auto-hide after 15 seconds, then slide back in after 1 minute (60s)
  useEffect(() => {
    if (!promo || !promo.active || !hasShownOnce) return;

    if (open) {
      const hideTimer = setTimeout(() => {
        setOpen(false);
      }, 15000); // Auto-remove after 15 seconds
      return () => clearTimeout(hideTimer);
    } else {
      const reopenTimer = setTimeout(() => {
        setOpen(true);
      }, 60000); // Reappear again after 1 minute
      return () => clearTimeout(reopenTimer);
    }
  }, [open, hasShownOnce, promo]);

  // Close smoothly whenever the user scrolls down
  useEffect(() => {
    if (!open) return;
    let lastY = window.scrollY;
    const onScroll = () => {
      const currentY = window.scrollY;
      if (Math.abs(currentY - lastY) > 15 && currentY > 30) {
        setOpen(false);
      }
      lastY = currentY;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [open]);

  if (!promo || !promo.active) return null;

  const handleCopy = async () => {
    if (!promo.promoCode) return;
    try {
      await navigator.clipboard.writeText(promo.promoCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          initial={{ x: 420, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 420, opacity: 0 }}
          transition={{ type: "spring", stiffness: 250, damping: 26 }}
          aria-label="Special Offer"
          className="fixed top-20 right-4 z-[45] w-[calc(100vw-2rem)] max-w-[330px] overflow-visible bg-transparent sm:top-24 sm:right-6"
        >
          {/* Compact Burst Shards */}
          <motion.svg
            initial={{ scale: 0, x: 6 }}
            animate={{ scale: 1, x: 0 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 260 }}
            aria-hidden
            viewBox="0 0 80 80"
            className="pointer-events-none absolute -left-3 -top-3 hidden h-8 w-8 sm:block"
          >
            <polygon points="10,16 58,64 26,4" fill="#E11D48" />
            <polygon points="4,46 64,62 12,32" fill="#1D2B4F" />
            <polygon points="28,36 60,54 38,26" fill="#7AC143" />
          </motion.svg>

          <motion.svg
            initial={{ scale: 0, x: -6 }}
            animate={{ scale: 1, x: 0 }}
            transition={{ delay: 0.24, type: "spring", stiffness: 260 }}
            aria-hidden
            viewBox="0 0 80 80"
            className="pointer-events-none absolute -right-2 -bottom-2 hidden h-7 w-7 sm:block"
          >
            <polygon points="68,14 14,62 48,4" fill="#118A36" />
            <polygon points="72,38 20,60 58,24" fill="#7AC143" />
          </motion.svg>

          <div className="relative">
            {/* Compact Close Button */}
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close offer"
              className="absolute -right-2 -top-2.5 z-30 flex h-6 w-6 items-center justify-center rounded-full bg-[#1D2B4F] text-white shadow ring-2 ring-white transition hover:bg-[#E11D48]"
            >
              <X className="h-3 w-3" />
            </button>

            {/* Compact Tilted Printage Green Ribbon */}
            <motion.div
              initial={{ rotate: 2, scale: 0.96 }}
              animate={{ rotate: -1, scale: 1 }}
              transition={{ delay: 0.14, type: "spring", stiffness: 260 }}
              className="flex items-center justify-between gap-2.5 rounded-lg border-2 border-white bg-gradient-to-r from-[#0E752C] via-[#118A36] to-[#16A34A] px-3 py-2 shadow-[0_12px_28px_rgba(11,93,36,0.28)]"
            >
              <div className="min-w-0 text-left">
                <div className="text-[8px] font-extrabold uppercase tracking-widest text-[#D9F99D]">
                  {promo.badge || "SPECIAL OFFER"}
                </div>
                <h3 className="truncate font-sans text-xs font-black uppercase tracking-tight text-white">
                  {promo.title}
                </h3>
              </div>

              {/* Compact Discount Badge */}
              <div className="flex shrink-0 items-center gap-0.5 rounded-md bg-white px-2 py-0.5 shadow-sm">
                <span className="font-sans text-sm font-black tracking-tight text-[#E11D48]">
                  {promo.discountText}
                </span>
                <motion.span
                  animate={{ rotate: [0, 8, -6, 0] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                  className="font-sans text-sm font-black leading-none text-[#E11D48]"
                >
                  !
                </motion.span>
              </div>
            </motion.div>

            {/* Compact Action Row */}
            <div className="mt-1.5 flex items-center justify-end gap-1.5 pr-0.5">
              {promo.promoCode && (
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1 rounded-full border border-dashed border-[#118A36] bg-white/95 px-2.5 py-0.5 text-[10px] font-extrabold text-[#118A36] shadow-sm backdrop-blur transition hover:bg-[#118A36] hover:text-white"
                >
                  <span className="font-mono tracking-wider">{promo.promoCode}</span>
                  {copied ? (
                    <Check className="h-2.5 w-2.5" />
                  ) : (
                    <Copy className="h-2.5 w-2.5" />
                  )}
                </button>
              )}

              <a
                href={promo.ctaHref || "#contact"}
                onClick={() => setOpen(false)}
                className="inline-flex items-center gap-1 rounded-full bg-[#1D2B4F] px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white shadow-sm transition hover:bg-[#118A36]"
              >
                {promo.ctaLabel || "Claim"}
                <ArrowUpRight className="h-3 w-3" />
              </a>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
