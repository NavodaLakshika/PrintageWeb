"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function HangingStatusSign() {
  const [isOpenNow, setIsOpenNow] = useState<boolean | null>(null);

  useEffect(() => {
    const checkStudioOpen = () => {
      const now = new Date();
      const day = now.getDay(); // 0 = Sun, 1..6 = Mon..Sat
      const hour = now.getHours();
      setIsOpenNow(day >= 1 && day <= 6 && hour >= 9 && hour < 18);
    };
    checkStudioOpen();
    const timer = setInterval(checkStudioOpen, 60000);
    return () => clearInterval(timer);
  }, []);

  if (isOpenNow === null) return null;

  return (
    <div
      aria-label={isOpenNow ? "Studio is Open Now" : "Studio is Currently Closed"}
      className="pointer-events-auto absolute left-4 top-[62px] z-30 hidden select-none md:block lg:left-7"
    >
      {/* Top Hanging Suction Pin attached right under the navbar edge */}
      <div className="relative mx-auto flex flex-col items-center">
        <div className="z-20 h-3.5 w-3.5 rounded-full border-2 border-slate-300 bg-white shadow-sm" />

        {/* Gently Swinging Pendulum Signboard */}
        <motion.div
          style={{ transformOrigin: "50% 0%" }}
          animate={{ rotate: [-2.2, 2.2, -2.2] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
          whileHover={{
            rotate: [0, 5, -4, 2, 0],
            transition: { duration: 1.2, ease: "easeInOut" },
          }}
          className="relative -mt-1.5 flex flex-col items-center cursor-pointer"
        >
          {/* V-Shaped Hanging Strings */}
          <svg
            viewBox="0 0 120 38"
            className="h-9 w-[120px] overflow-visible"
            aria-hidden
          >
            <line
              x1="60"
              y1="2"
              x2="16"
              y2="37"
              stroke="#94A3B8"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <line
              x1="60"
              y1="2"
              x2="104"
              y2="37"
              stroke="#94A3B8"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>

          {/* Hanging Signboard Plaque (Green when Open, Red when Closed) */}
          <div
            className={cn(
              "-mt-1 w-[134px] rounded-lg border-[3px] border-white px-3 py-2.5 text-center text-white shadow-[0_14px_32px_rgba(15,23,42,0.22)] ring-1",
              isOpenNow
                ? "bg-gradient-to-br from-[#15993D] via-[#118A36] to-[#0B5D24] ring-[#118A36]/25"
                : "bg-gradient-to-br from-[#EF4444] via-[#DC2626] to-[#991B1B] ring-[#DC2626]/25"
            )}
          >
            {/* Corner Grommet Holes */}
            <div className="mb-0.5 flex items-center justify-between px-0.5">
              <span className="h-1.5 w-1.5 rounded-full bg-white/80" />
              <span className="h-1.5 w-1.5 rounded-full bg-white/80" />
            </div>

            {/* Script + WE'RE line */}
            <div className="flex items-baseline justify-center gap-1 leading-none">
              <span className="font-serif text-[13px] italic font-bold text-white/95">
                {isOpenNow ? "Come in" : "Sorry"}
              </span>
              <span className="text-[9px] font-black uppercase tracking-wider text-white/90">
                WE&rsquo;RE
              </span>
            </div>

            {/* Subtle Brush Underline */}
            <div className="mx-auto my-1 h-[1.5px] w-16 rounded-full bg-white/60" />

            {/* Giant OPEN / CLOSED Wordmark */}
            <div className="font-sans text-[26px] font-black leading-none tracking-tight text-white drop-shadow-sm">
              {isOpenNow ? "OPEN" : "CLOSED"}
            </div>

            {/* Studio Hours Footer */}
            <div className="mt-1.5 text-[8px] font-bold uppercase tracking-wider text-white/85">
              Mon–Sat • 9AM–6PM
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

