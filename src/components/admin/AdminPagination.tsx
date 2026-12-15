"use client";

import React, { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface AdminPaginationProps {
  page: number;
  totalPages: number;
  total: number;
  limit: number;
  itemLabel: string;
  limitOptions?: number[];
  onPageChange: (nextPage: number) => void;
  onLimitChange: (nextLimit: number) => void;
}

const DEFAULT_LIMIT_OPTIONS = [5, 10, 20, 50];

export function AdminPagination({
  page,
  totalPages,
  total,
  limit,
  itemLabel,
  limitOptions = DEFAULT_LIMIT_OPTIONS,
  onPageChange,
  onLimitChange,
}: AdminPaginationProps) {
  const [jumpInput, setJumpInput] = useState("");

  if (total === 0) return null;

  const startItem = (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, total);

  const getVisiblePages = (): (number | "dots")[] => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages: (number | "dots")[] = [1];
    if (page > 3) pages.push("dots");
    const start = Math.max(2, page - 1);
    const end = Math.min(totalPages - 1, page + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    if (page < totalPages - 2) pages.push("dots");
    pages.push(totalPages);
    return pages;
  };

  const handleJump = (e: React.FormEvent) => {
    e.preventDefault();
    const target = Number(jumpInput);
    if (!Number.isFinite(target)) return;
    const clamped = Math.min(totalPages, Math.max(1, Math.floor(target)));
    setJumpInput("");
    if (clamped !== page) {
      onPageChange(clamped);
    }
  };

  return (
    <div className="mt-6 flex flex-col gap-4 rounded-[10px] border border-slate-200 bg-[#F8FAFC] px-4 py-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
      {/* Left: Range Summary + Per-Page Dropdown */}
      <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-500">
        <span>
          Showing{" "}
          <span className="font-extrabold text-[#0F172A]">
            {startItem.toLocaleString()}–{endItem.toLocaleString()}
          </span>{" "}
          of{" "}
          <span className="font-extrabold text-[#118A36]">
            {total.toLocaleString()}
          </span>{" "}
          {itemLabel}
        </span>

        <div className="flex items-center gap-1.5 border-l border-slate-200 pl-3">
          <span className="text-[11px] font-bold text-slate-400">Show:</span>
          <div className="relative">
            <select
              value={limit}
              onChange={(e) => onLimitChange(Number(e.target.value))}
              aria-label={`Items per page for ${itemLabel}`}
              className="cursor-pointer appearance-none rounded-[6px] border border-slate-200 bg-white py-1 pl-2.5 pr-7 text-xs font-bold text-[#0F172A] focus:border-[#118A36] focus:outline-none"
            >
              {limitOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt} / page
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
            />
          </div>
        </div>
      </div>

      {/* Center / Right: First, Prev, Smart Numbers, Next, Last + Jump-to-Page */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(1)}
            aria-label="First page"
            title="First page"
            className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-slate-200 bg-white text-slate-600 transition hover:border-[#118A36] hover:text-[#118A36] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronsLeft className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            aria-label="Previous page"
            title="Previous page"
            className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-slate-200 bg-white text-slate-600 transition hover:border-[#118A36] hover:text-[#118A36] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>

          {getVisiblePages().map((entry, idx) =>
            entry === "dots" ? (
              <span
                key={`dots-${idx}`}
                className="px-1.5 text-xs font-bold text-slate-400"
              >
                …
              </span>
            ) : (
              <button
                key={entry}
                type="button"
                onClick={() => onPageChange(entry)}
                className={cn(
                  "h-8 min-w-[32px] rounded-[6px] px-2 text-xs font-extrabold transition",
                  entry === page
                    ? "bg-[#118A36] text-white shadow-sm"
                    : "border border-slate-200 bg-white text-slate-700 hover:border-[#118A36] hover:text-[#118A36]"
                )}
              >
                {entry.toLocaleString()}
              </button>
            )
          )}

          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            aria-label="Next page"
            title="Next page"
            className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-slate-200 bg-white text-slate-600 transition hover:border-[#118A36] hover:text-[#118A36] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange(totalPages)}
            aria-label="Last page"
            title="Last page"
            className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-slate-200 bg-white text-slate-600 transition hover:border-[#118A36] hover:text-[#118A36] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronsRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Jump to Page (for 10,000+ items) */}
        {totalPages > 1 && (
          <form
            onSubmit={handleJump}
            className="flex items-center gap-1.5 border-l border-slate-200 pl-2"
          >
            <input
              type="number"
              min={1}
              max={totalPages}
              value={jumpInput}
              onChange={(e) => setJumpInput(e.target.value)}
              placeholder={`1–${totalPages}`}
              aria-label="Jump to page number"
              className="h-8 w-16 rounded-[6px] border border-slate-200 bg-white px-2 text-center text-xs font-bold text-[#0F172A] focus:border-[#118A36] focus:outline-none"
            />
            <button
              type="submit"
              className="h-8 rounded-[6px] bg-[#1D2B4F] px-2.5 text-[11px] font-bold text-white transition hover:bg-[#118A36]"
            >
              Go
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
