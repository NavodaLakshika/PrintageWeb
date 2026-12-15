"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  FolderKanban,
  Briefcase,
  Film,
  Star,
  Tag,
  Layers,
  Plus,
  Pencil,
  Trash2,
  ArrowUpRight,
} from "lucide-react";
import type { ConfirmVariant } from "@/components/admin/ConfirmModal";
import { FormDrawer } from "@/components/admin/FormDrawer";
import { cn } from "@/lib/utils";

export interface MasterCategoryItem {
  id: number;
  name: string;
  slug: string;
  accentColor: string;
  _count?: { projects: number };
}

interface MasterFilesPanelProps {
  categories: MasterCategoryItem[];
  counts: {
    projects: number;
    services: number;
    videos: number;
    reviews: number;
    promotions: number;
  };
  onCategoriesChanged: () => Promise<void>;
  onOpenMasterTab: (
    target: "portfolio" | "services" | "videos" | "reviews" | "promotions",
    openCreateForm?: boolean
  ) => void;
  onRequestConfirm: (opts: {
    variant: ConfirmVariant;
    title: string;
    description: string;
    confirmLabel?: string;
    action: () => Promise<void>;
  }) => void;
  onShowToast: (message: string, type?: "success" | "error", title?: string) => void;
}

const BRAND_SWATCHES = [
  { name: "Printage Green", hex: "#118A36" },
  { name: "Deep Emerald", hex: "#0B5D24" },
  { name: "Lime Accent", hex: "#7AC143" },
  { name: "Printage Navy", hex: "#1D2B4F" },
  { name: "Studio Amber", hex: "#F59E0B" },
  { name: "Teal Studio", hex: "#0F766E" },
  { name: "Crimson Print", hex: "#E11D48" },
];

export function MasterFilesPanel({
  categories,
  counts,
  onCategoriesChanged,
  onOpenMasterTab,
  onRequestConfirm,
  onShowToast,
}: MasterFilesPanelProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [catName, setCatName] = useState("");
  const [catColor, setCatColor] = useState("#118A36");

  const openCreateCategory = () => {
    setEditingId(null);
    setCatName("");
    setCatColor("#118A36");
    setDrawerOpen(true);
  };

  const openEditCategory = (cat: MasterCategoryItem) => {
    setEditingId(cat.id);
    setCatName(cat.name);
    setCatColor(cat.accentColor || "#118A36");
    setDrawerOpen(true);
  };

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const isEdit = editingId !== null;
    onRequestConfirm({
      variant: isEdit ? "edit" : "save",
      title: isEdit ? "Update master category?" : "Create master category?",
      description: isEdit
        ? `Save changes to category "${catName}"?`
        : `Add "${catName}" to Printage Design Categories Master?`,
      confirmLabel: isEdit ? "Update" : "Create",
      action: async () => {
        const url = isEdit ? `/api/categories/${editingId}` : "/api/categories";
        const res = await fetch(url, {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: catName, accentColor: catColor }),
        });
        const data = await res.json();
        if (!res.ok) {
          onShowToast(data.error || "Failed to save category.", "error");
          return;
        }
        await onCategoriesChanged();
        setDrawerOpen(false);
        onShowToast(
          isEdit ? "Category updated!" : "New master category created!"
        );
      },
    });
  };

  const handleDeleteCategory = (cat: MasterCategoryItem) => {
    onRequestConfirm({
      variant: "delete",
      title: "Delete this master category?",
      description: `If you delete "${cat.name}", it will be permanently removed from MySQL.`,
      confirmLabel: "Delete",
      action: async () => {
        const res = await fetch(`/api/categories/${cat.id}`, {
          method: "DELETE",
        });
        const data = await res.json();
        if (!res.ok) {
          onShowToast(data.error || "Could not delete category.", "error");
          return;
        }
        await onCategoriesChanged();
        onShowToast(`Deleted "${cat.name}".`);
      },
    });
  };

  const MASTER_DIRECTORY = [
    {
      code: "MF-01",
      title: "Design Categories",
      subtitle: "Master taxonomy & accent swatches",
      count: categories.length,
      icon: Layers,
      accent: "bg-[#EBF7E3] text-[#118A36]",
      onOpen: openCreateCategory,
      onCreate: openCreateCategory,
      openLabel: "Manage Below",
    },
    {
      code: "MF-02",
      title: "Design Works Master",
      subtitle: "10,000+ portfolio designs & mockups",
      count: counts.projects,
      icon: FolderKanban,
      accent: "bg-slate-100 text-[#1D2B4F]",
      onOpen: () => onOpenMasterTab("portfolio", false),
      onCreate: () => onOpenMasterTab("portfolio", true),
      openLabel: "Open List",
    },
    {
      code: "MF-03",
      title: "Studio Packages Master",
      subtitle: "1,000+ pricing & service plans",
      count: counts.services,
      icon: Briefcase,
      accent: "bg-[#EBF7E3] text-[#0B5D24]",
      onOpen: () => onOpenMasterTab("services", false),
      onCreate: () => onOpenMasterTab("services", true),
      openLabel: "Open List",
    },
    {
      code: "MF-04",
      title: "Video Reels Master",
      subtitle: "1,000+ 3D motion & brand reels",
      count: counts.videos,
      icon: Film,
      accent: "bg-amber-50 text-amber-700",
      onOpen: () => onOpenMasterTab("videos", false),
      onCreate: () => onOpenMasterTab("videos", true),
      openLabel: "Open List",
    },
    {
      code: "MF-05",
      title: "Client Reviews Master",
      subtitle: "Verified testimonials & approvals",
      count: counts.reviews,
      icon: Star,
      accent: "bg-teal-50 text-teal-700",
      onOpen: () => onOpenMasterTab("reviews", false),
      onCreate: () => onOpenMasterTab("reviews", true),
      openLabel: "Open List",
    },
    {
      code: "MF-06",
      title: "Promo Offers Master",
      subtitle: "Homepage discount banners & codes",
      count: counts.promotions,
      icon: Tag,
      accent: "bg-rose-50 text-rose-600",
      onOpen: () => onOpenMasterTab("promotions", false),
      onCreate: () => onOpenMasterTab("promotions", true),
      openLabel: "Open List",
    },
  ];

  return (
    <div className="space-y-5">
      {/* 1. MASTER FILE DIRECTORY GRID (Clean 3x2 Executive Cards) */}
      <div className="rounded-[16px] border border-slate-200/70 bg-white p-5 shadow-[0_10px_28px_rgba(15,23,42,0.06)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#118A36]">
              Printage Master Data Hub
            </span>
            <h2 className="font-sans text-lg font-extrabold text-[#0F172A]">
              Master File List
            </h2>
          </div>
          <button
            type="button"
            onClick={openCreateCategory}
            className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#118A36] px-4 py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#0B5D24]"
          >
            <Plus className="h-3.5 w-3.5" />
            New Category
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {MASTER_DIRECTORY.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.code}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
                whileHover={{ y: -3 }}
                className="flex flex-col justify-between rounded-[10px] border border-slate-200 bg-[#FAFDFB] p-4 transition hover:border-[#118A36]/50 hover:bg-white hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        "flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px]",
                        item.accent
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div>
                      <span className="text-[9.5px] font-extrabold tracking-widest text-slate-400">
                        {item.code}
                      </span>
                      <h3 className="font-sans text-sm font-extrabold text-[#0F172A]">
                        {item.title}
                      </h3>
                      <p className="text-[11px] text-slate-500">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-black text-[#1D2B4F] shadow-sm ring-1 ring-slate-200">
                    {item.count.toLocaleString()}
                  </span>
                </div>

                <div className="mt-3.5 flex items-center justify-end gap-2 border-t border-slate-100 pt-2.5">
                  <button
                    type="button"
                    onClick={item.onCreate}
                    className="inline-flex items-center gap-1 rounded-[5px] bg-[#EBF7E3] px-2.5 py-1 text-[11px] font-bold text-[#118A36] transition hover:bg-[#118A36] hover:text-white"
                  >
                    <Plus className="h-3 w-3" />
                    Add New
                  </button>
                  <button
                    type="button"
                    onClick={item.onOpen}
                    className="inline-flex items-center gap-1 rounded-[5px] border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-[#1D2B4F] transition hover:border-[#1D2B4F]"
                  >
                    {item.openLabel}
                    <ArrowUpRight className="h-3 w-3" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* 2. DESIGN CATEGORIES MASTER TABLE (Clean Single-Screen Table) */}
      <div className="rounded-[16px] border border-slate-200/70 bg-white p-5 shadow-[0_10px_28px_rgba(15,23,42,0.06)]">
        <div className="flex items-center justify-between pb-3">
          <div>
            <h3 className="font-sans text-sm font-extrabold text-[#0F172A]">
              MF-01 • Design Categories Master ({categories.length})
            </h3>
            <p className="text-[11px] text-slate-500">
              Categories used across the Design Gallery filter bar and portfolio forms
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-y border-slate-100 bg-[#F8FAFC] text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400">
                <th className="px-3.5 py-2.5">Code</th>
                <th className="px-3.5 py-2.5">Category Name</th>
                <th className="px-3.5 py-2.5">Slug</th>
                <th className="px-3.5 py-2.5">Brand Swatch</th>
                <th className="px-3.5 py-2.5">Linked Designs</th>
                <th className="px-3.5 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {categories.map((cat) => (
                <tr
                  key={cat.id}
                  className="transition-colors hover:bg-[#FAFDFB]"
                >
                  <td className="px-3.5 py-2.5 font-bold text-slate-400">
                    CAT-0{cat.id}
                  </td>
                  <td className="px-3.5 py-2.5 font-extrabold text-[#0F172A]">
                    {cat.name}
                  </td>
                  <td className="px-3.5 py-2.5 font-mono text-[11px] text-slate-500">
                    /{cat.slug}
                  </td>
                  <td className="px-3.5 py-2.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[10.5px] font-bold text-slate-700">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: cat.accentColor || "#118A36" }}
                      />
                      {cat.accentColor}
                    </span>
                  </td>
                  <td className="px-3.5 py-2.5 font-extrabold text-[#118A36]">
                    {cat._count?.projects ?? 0} works
                  </td>
                  <td className="px-3.5 py-2.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditCategory(cat)}
                        className="inline-flex items-center gap-1 rounded-[5px] bg-[#EBF7E3] px-2.5 py-1 text-[11px] font-bold text-[#118A36] transition hover:bg-[#118A36] hover:text-white"
                      >
                        <Pencil className="h-3 w-3" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCategory(cat)}
                        className="inline-flex items-center gap-1 rounded-[5px] bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-600 transition hover:bg-rose-600 hover:text-white"
                      >
                        <Trash2 className="h-3 w-3" />
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* UNIQUE SLIDE-OVER FORM DRAWER FOR MASTER CATEGORY */}
      <FormDrawer
        open={drawerOpen}
        badge="MF-01 • MASTER FILE"
        title={
          editingId !== null
            ? "Edit Design Category"
            : "Create Design Category"
        }
        subtitle="Organize your graphic design portfolio with custom brand accent colors."
        onClose={() => setDrawerOpen(false)}
      >
        <form onSubmit={handleSaveCategory} className="space-y-5">
          {/* Live Pill Preview */}
          <div className="rounded-[10px] border border-dashed border-slate-200 bg-[#F8FAFC] p-4 text-center">
            <span className="block text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Live Category Badge Preview
            </span>
            <div className="mt-2.5 flex justify-center">
              <span
                className="inline-flex items-center gap-2 rounded-[5px] px-4 py-1.5 text-xs font-extrabold text-white shadow-sm"
                style={{ backgroundColor: catColor }}
              >
                {catName.trim() || "New Category Name"}
              </span>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Category Name *
            </label>
            <input
              required
              type="text"
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              placeholder="e.g. Packaging & Labels"
              className="w-full rounded-[8px] border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm font-medium text-[#0F172A] focus:border-[#118A36] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#118A36]/15"
            />
          </div>

          <div>
            <label className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Brand Accent Swatch
            </label>
            <div className="flex flex-wrap items-center gap-2.5">
              {BRAND_SWATCHES.map((sw) => (
                <button
                  key={sw.hex}
                  type="button"
                  onClick={() => setCatColor(sw.hex)}
                  title={sw.name}
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-full border-2 transition-transform hover:scale-110",
                    catColor.toLowerCase() === sw.hex.toLowerCase()
                      ? "border-[#0F172A] scale-110 shadow-md"
                      : "border-white shadow-sm"
                  )}
                  style={{ backgroundColor: sw.hex }}
                />
              ))}
              <input
                type="color"
                value={catColor}
                onChange={(e) => setCatColor(e.target.value)}
                aria-label="Custom accent color"
                className="h-9 w-11 cursor-pointer rounded-[6px] border border-slate-200 bg-white p-0.5"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="rounded-[6px] border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-[6px] bg-[#118A36] px-6 py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#0B5D24]"
            >
              {editingId !== null ? "Update Category" : "Save Category"}
            </button>
          </div>
        </form>
      </FormDrawer>
    </div>
  );
}

