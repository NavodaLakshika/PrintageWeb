"use client";

import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertTriangle,
  CheckCircle2,
  Pencil,
  LogOut,
  Loader2,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type ConfirmVariant = "save" | "edit" | "delete" | "logout";

export interface ConfirmModalProps {
  open: boolean;
  variant: ConfirmVariant;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

const VARIANT_CONFIG: Record<
  ConfirmVariant,
  {
    icon: typeof CheckCircle2;
    badgeText: string;
    headerBg: string;
    buttonBg: string;
    ringColor: string;
    defaultConfirm: string;
  }
> = {
  save: {
    icon: CheckCircle2,
    badgeText: "Confirm Save",
    headerBg: "bg-gradient-to-r from-[#0B5D24] via-[#118A36] to-[#1FA34A]",
    buttonBg: "bg-[#118A36] hover:bg-[#0B5D24] text-white",
    ringColor: "border-[#118A36]/25",
    defaultConfirm: "Save",
  },
  edit: {
    icon: Pencil,
    badgeText: "Confirm Update",
    headerBg: "bg-gradient-to-r from-[#1D2B4F] via-[#243663] to-[#118A36]",
    buttonBg: "bg-[#1D2B4F] hover:bg-[#118A36] text-white",
    ringColor: "border-[#1D2B4F]/25",
    defaultConfirm: "Update",
  },
  delete: {
    icon: AlertTriangle,
    badgeText: "Confirm Delete",
    headerBg: "bg-gradient-to-r from-[#9F1239] via-[#BE123C] to-[#E11D48]",
    buttonBg: "bg-[#E11D48] hover:bg-[#BE123C] text-white",
    ringColor: "border-rose-200",
    defaultConfirm: "Delete",
  },
  logout: {
    icon: LogOut,
    badgeText: "Studio Sign Out",
    headerBg: "bg-gradient-to-r from-[#0F172A] via-[#1D2B4F] to-[#0B5D24]",
    buttonBg: "bg-[#1D2B4F] hover:bg-[#118A36] text-white",
    ringColor: "border-[#1D2B4F]/25",
    defaultConfirm: "Sign Out",
  },
};

/**
 * Printage DIGITAL Top-Right Corner Animated Confirmation Modal
 */
export function ConfirmModal({
  open,
  variant,
  title,
  description,
  confirmLabel,
  cancelLabel = "Cancel",
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  useEffect(() => {
    if (!open || loading) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, loading, onCancel]);

  const cfg = VARIANT_CONFIG[variant];
  const Icon = cfg.icon;

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Soft Click-Away Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => {
              if (!loading) onCancel();
            }}
            className="fixed inset-0 z-[120] bg-[#0F172A]/30 backdrop-blur-[2px]"
          />

          {/* Top-Right Corner Printage Branded Confirmation Card */}
          <motion.div
            initial={{ opacity: 0, x: 56, y: -12, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 56, y: -12, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className={cn(
              "fixed right-4 top-4 z-[130] w-[calc(100vw-32px)] max-w-[390px] overflow-hidden rounded-[10px] border bg-white shadow-[0_24px_60px_rgba(11,34,20,0.22)] sm:right-6 sm:top-6",
              cfg.ringColor
            )}
          >
            {/* Branded Printage Header Band */}
            <div
              className={cn(
                "flex items-center justify-between px-4 py-3 text-white",
                cfg.headerBg
              )}
            >
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-[5px] bg-white/15">
                  <Icon className="h-3.5 w-3.5 text-white" />
                </span>
                <span className="text-[11px] font-extrabold uppercase tracking-[0.14em]">
                  {cfg.badgeText}
                </span>
              </div>

              <button
                type="button"
                disabled={loading}
                onClick={onCancel}
                aria-label="Close confirmation dialog"
                className="rounded-[5px] p-1 text-white/80 transition hover:bg-white/15 hover:text-white disabled:opacity-40"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Clean White Content Body */}
            <div className="px-5 py-4">
              <h3 className="font-sans text-[15px] font-extrabold leading-snug text-[#0F172A]">
                {title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                {description}
              </p>
            </div>

            {/* Crisp Neutral Footer Action Bar */}
            <div className="flex items-center justify-end gap-2 border-t border-slate-100 bg-[#F8FAFC] px-5 py-3">
              <button
                type="button"
                disabled={loading}
                onClick={onCancel}
                className="rounded-[5px] border border-slate-300 bg-white px-4 py-1.5 text-xs font-bold text-slate-600 transition hover:border-slate-400 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-40"
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={onConfirm}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-[5px] px-4 py-1.5 text-xs font-extrabold shadow-sm transition disabled:opacity-65",
                  cfg.buttonBg
                )}
              >
                {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {loading ? "Processing..." : confirmLabel || cfg.defaultConfirm}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
