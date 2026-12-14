"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

const STORAGE_KEY = "printage_cookie_consent";

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        const timer = setTimeout(() => setVisible(true), 1000);
        return () => clearTimeout(timer);
      }
    } catch {
      setVisible(true);
    }
  }, []);

  const handleChoice = (choice: "accepted" | "essential") => {
    try {
      window.localStorage.setItem(STORAGE_KEY, choice);
    } catch {
      // ignore storage errors
    }
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 70, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 70, opacity: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          role="dialog"
          aria-label="Cookie consent"
          className="fixed bottom-4 left-4 z-[60] flex w-[calc(100vw-2rem)] max-w-[680px] flex-col gap-3 rounded-xl border border-slate-200/90 border-l-[4px] border-l-[#118A36] bg-white px-5 py-3 shadow-[0_14px_40px_rgba(11,34,20,0.14)] sm:bottom-5 sm:left-6 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
        >
          <p className="text-xs leading-relaxed text-slate-600">
            <span className="font-bold text-slate-900">Cookies:</span>{" "}
            We use cookies to keep your session secure and improve your experience on
            Printage Digital.
          </p>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => handleChoice("essential")}
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50"
            >
              Essential Only
            </button>
            <button
              type="button"
              onClick={() => handleChoice("accepted")}
              className="rounded-lg bg-[#118A36] px-4 py-1.5 text-xs font-bold text-white transition hover:bg-[#0D722B]"
            >
              Accept All
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
