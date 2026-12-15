"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { UploadCloud, Film, Image as ImageIcon } from "lucide-react";

interface UploadLoadingModalProps {
  open: boolean;
  mediaType?: "image" | "video";
  fileName?: string;
  progress?: number;
  label?: string;
}

export function UploadLoadingModal({
  open,
  mediaType = "image",
  fileName,
  progress = 68,
  label = "Uploading Media to Printage Studio...",
}: UploadLoadingModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[140] flex items-center justify-center bg-[#0F172A]/45 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 10 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            className="relative w-full max-w-sm overflow-hidden rounded-[16px] border border-slate-200 bg-white p-6 text-center shadow-[0_24px_65px_rgba(11,93,36,0.22)]"
          >
            {/* Top Animated Gradient Accent Bar */}
            <div className="absolute left-0 right-0 top-0 h-1 bg-gradient-to-r from-[#0B5D24] via-[#118A36] to-[#7AC143]" />

            {/* Pulsing Dual-Ring Upload Graphic */}
            <div className="relative mx-auto flex h-16 w-16 items-center justify-center">
              <motion.span
                animate={{ scale: [1, 1.32, 1], opacity: [0.45, 0, 0.45] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                className="absolute inset-0 rounded-full bg-[#7AC143]/35"
              />
              <motion.span
                animate={{ rotate: 360 }}
                transition={{ duration: 2.2, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 rounded-full border-2 border-dashed border-[#118A36]/50"
              />
              <div className="relative flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#118A36] to-[#0B5D24] text-white shadow-md">
                {mediaType === "video" ? (
                  <Film className="h-5 w-5" />
                ) : (
                  <ImageIcon className="h-5 w-5" />
                )}
              </div>
            </div>

            <h3 className="mt-4 font-sans text-base font-extrabold text-[#0F172A]">
              {label}
            </h3>
            {fileName && (
              <p className="mt-1 truncate px-4 text-xs font-medium text-slate-500">
                {fileName}
              </p>
            )}

            {/* Animated Progress Bar */}
            <div className="mt-5">
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <motion.div
                  initial={{ width: "12%" }}
                  animate={{ width: `${Math.min(100, Math.max(15, progress))}%` }}
                  transition={{ duration: 0.45, ease: "easeOut" }}
                  className="h-full rounded-full bg-gradient-to-r from-[#0B5D24] via-[#118A36] to-[#7AC143]"
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px] font-bold text-slate-500">
                <span className="inline-flex items-center gap-1 text-[#118A36]">
                  <UploadCloud className="h-3.5 w-3.5" />
                  {mediaType === "video" ? "Processing video" : "Optimizing image"}
                </span>
                <span>{Math.min(100, Math.round(progress))}%</span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface SystemPanelLoaderProps {
  open: boolean;
  label?: string;
}

export function SystemPanelLoader({
  open,
  label = "Syncing Printage Studio...",
}: SystemPanelLoaderProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[135] flex items-center justify-center bg-[#F3F6F4]/75 backdrop-blur-[3px]"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            className="flex flex-col items-center gap-4 rounded-[16px] border border-slate-200 bg-white px-8 py-6 shadow-[0_20px_50px_rgba(11,93,36,0.14)]"
          >
            {/* Animated Graphic-Design 4-Bar CMYK / Printage Equalizer */}
            <div className="flex h-10 items-end gap-1.5">
              {[
                { color: "bg-[#0B5D24]", delay: 0 },
                { color: "bg-[#118A36]", delay: 0.12 },
                { color: "bg-[#7AC143]", delay: 0.24 },
                { color: "bg-[#1D2B4F]", delay: 0.36 },
              ].map((bar, idx) => (
                <motion.span
                  key={idx}
                  animate={{ height: ["14px", "36px", "14px"] }}
                  transition={{
                    duration: 0.85,
                    repeat: Infinity,
                    delay: bar.delay,
                    ease: "easeInOut",
                  }}
                  className={`w-2.5 rounded-full ${bar.color}`}
                />
              ))}
            </div>
            <div className="text-center">
              <div className="font-sans text-xs font-extrabold uppercase tracking-[0.16em] text-[#1D2B4F]">
                {label}
              </div>
              <div className="mt-0.5 text-[11px] font-medium text-slate-400">
                Printage DIGITAL Admin CMS
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

