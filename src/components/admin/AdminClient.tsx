"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Inbox,
  FolderKanban,
  Briefcase,
  Film,
  Star,
  Tag,
  LogOut,
  Plus,
  Trash2,
  Pencil,
  Upload,
  Search,
  Bell,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  EyeOff,
  Power,
  RefreshCw,
  X,
  Menu,
  Database,
  ChevronDown,
  MapPin,
  Layers,
} from "lucide-react";
import type { SessionPayload } from "@/lib/auth";
import type {
  CategoryDTO,
  ProjectDTO,
  PromotionDTO,
  ServiceDTO,
  VideoReelDTO,
  TestimonialDTO,
} from "@/lib/data";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { AuthScreen } from "@/components/auth/AuthScreen";
import { ConfirmModal, type ConfirmVariant } from "@/components/admin/ConfirmModal";
import {
  UploadLoadingModal,
  SystemPanelLoader,
} from "@/components/admin/LoadingModal";
import { AdminPagination } from "@/components/admin/AdminPagination";
import { FormDrawer } from "@/components/admin/FormDrawer";
import {
  MasterFilesPanel,
  type MasterCategoryItem,
} from "@/components/admin/MasterFilesPanel";
import { cn } from "@/lib/utils";

interface InquiryItem {
  id: number;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  serviceType: string;
  budget: string;
  timeline?: string;
  message: string;
  status: string;
  createdAt: string;
}

interface AdminTestimonialItem extends TestimonialDTO {
  featured: boolean;
  createdAt?: string;
}

interface AdminClientProps {
  initialSession: SessionPayload | null;
  categories: CategoryDTO[];
  initialDbConnected: boolean;
}

type AdminTab =
  | "dashboard"
  | "master"
  | "inquiries"
  | "portfolio"
  | "services"
  | "videos"
  | "reviews"
  | "promotions";

interface ConfirmState {
  open: boolean;
  variant: ConfirmVariant;
  title: string;
  description: string;
  confirmLabel?: string;
  action: (() => Promise<void>) | null;
}

const YEAR_OPTIONS = ["2027", "2026", "2025", "2024", "2023"];
const TURNAROUND_OPTIONS = [
  "3–5 Days",
  "5–7 Days",
  "1–2 Weeks",
  "2–3 Weeks",
  "3–4 Weeks",
  "Monthly Retainer",
];
const VIDEO_CATEGORY_OPTIONS = [
  "MOTION & 3D",
  "BRAND FILM",
  "PACKAGING REEL",
  "SOCIAL COMMERCIAL",
  "LOGO REVEAL",
  "EXHIBITION VISUALS",
];
const VIDEO_DURATION_OPTIONS = [
  "00:15",
  "00:30",
  "00:45",
  "01:00",
  "01:30",
  "02:00",
  "03:00+",
];
const PROMO_BADGE_OPTIONS = [
  "LIMITED OFFER",
  "SEASONAL DEAL",
  "FLASH SALE",
  "NEW CLIENT",
  "PRINT SPECIAL",
];
const PROMO_CTA_TARGETS = [
  { label: "Contact Us (/contact)", value: "/contact" },
  { label: "Studio Packages (/packages)", value: "/packages" },
  { label: "Design Gallery (/designs)", value: "/designs" },
  { label: "Video Reels (/videos)", value: "/videos" },
  { label: "Studio Locations (/locations)", value: "/locations" },
];
const INQUIRY_STATUSES = ["NEW", "IN_PROGRESS", "COMPLETED", "ARCHIVED"];

interface AdminStatsDTO {
  categoryBreakdown: { id: number; name: string; count: number; share: number }[];
  inquiryBreakdown: { label: string; key: string; count: number }[];
  engagement: {
    designReactions: number;
    designFeedbacks: number;
    videoReactions: number;
    videoFeedbacks: number;
    totalInteractions: number;
  };
}

const CATEGORY_DOT_COLORS = [
  "bg-[#118A36]",
  "bg-[#1D2B4F]",
  "bg-[#7AC143]",
  "bg-[#F59E0B]",
  "bg-[#0F766E]",
];

const inputClass =
  "w-full rounded-[8px] border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm font-medium text-[#0F172A] transition placeholder:text-slate-400 focus:border-[#118A36] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#118A36]/15";
const labelClass =
  "mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500";

/**
 * Custom Styled Select with Clean Lucide Chevron (Fixes native Windows dropdown arrow styling!)
 */
function StyledSelect({
  className,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative w-full">
      <select
        {...props}
        className={cn(
          "w-full appearance-none rounded-[8px] border border-slate-200 bg-[#F8FAFC] py-2.5 pl-3.5 pr-10 text-sm font-semibold text-[#0F172A] transition focus:border-[#118A36] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#118A36]/15 cursor-pointer",
          className
        )}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
      />
    </div>
  );
}

export function AdminClient({
  initialSession,
  categories,
  initialDbConnected,
}: AdminClientProps) {
  const [session, setSession] = useState<SessionPayload | null>(initialSession);
  const [dbConnected, setDbConnected] = useState(initialDbConnected);
  const [tab, setTab] = useState<AdminTab>("dashboard");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // System & Upload Loaders
  const [initialLoading, setInitialLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [sectionLoading, setSectionLoading] = useState<boolean>(false);
  const [actionLoading, setActionLoading] = useState<boolean>(false);

  const [uploadLoader, setUploadLoader] = useState<{
    open: boolean;
    mediaType: "image" | "video";
    fileName: string;
    progress: number;
    label: string;
  }>({
    open: false,
    mediaType: "image",
    fileName: "",
    progress: 0,
    label: "Uploading Media...",
  });

  // Unique Top-Right Animated Toast Alert
  const [toast, setToast] = useState<{
    id: number;
    type: "success" | "error";
    title: string;
    message: string;
  } | null>(null);

  const showToast = useCallback(
    (message: string, type: "success" | "error" = "success", title?: string) => {
      setToast({
        id: Date.now(),
        type,
        title: title || (type === "success" ? "Action Completed" : "Action Failed"),
        message,
      });
    },
    []
  );

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(t);
  }, [toast]);

  // Top-Right Confirmation Modal State
  const [confirmState, setConfirmState] = useState<ConfirmState>({
    open: false,
    variant: "save",
    title: "",
    description: "",
    action: null,
  });

  const requestConfirm = (opts: Omit<ConfirmState, "open">) => {
    setConfirmState({ ...opts, open: true });
  };

  const closeConfirm = () => {
    if (actionLoading) return;
    setConfirmState((prev) => ({ ...prev, open: false, action: null }));
  };

  const executeConfirm = async () => {
    if (!confirmState.action) return;
    setActionLoading(true);
    try {
      await confirmState.action();
      setConfirmState((prev) => ({ ...prev, open: false, action: null }));
    } finally {
      setActionLoading(false);
    }
  };

  // Global Header Search
  const [globalSearch, setGlobalSearch] = useState("");

  // Live MySQL Studio Analytics
  const [stats, setStats] = useState<AdminStatsDTO>({
    categoryBreakdown: [],
    inquiryBreakdown: [
      { label: "New", key: "NEW", count: 0 },
      { label: "In Progress", key: "IN_PROGRESS", count: 0 },
      { label: "Completed", key: "COMPLETED", count: 0 },
      { label: "Archived", key: "ARCHIVED", count: 0 },
    ],
    engagement: {
      designReactions: 0,
      designFeedbacks: 0,
      videoReactions: 0,
      videoFeedbacks: 0,
      totalInteractions: 0,
    },
  });

  // CMS Data States
  const [masterCategories, setMasterCategories] = useState<MasterCategoryItem[]>(
    categories.map((c) => ({ ...c }))
  );
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [inquiryFilter, setInquiryFilter] = useState<string>("ALL");
  const [inquiryPage, setInquiryPage] = useState<number>(1);
  const [inquiryLimit, setInquiryLimit] = useState<number>(3);

  const [projects, setProjects] = useState<ProjectDTO[]>([]);
  const [projectsTotal, setProjectsTotal] = useState<number>(0);
  const [projectPage, setProjectPage] = useState<number>(1);
  const [projectLimit, setProjectLimit] = useState<number>(5);
  const [projectTotalPages, setProjectTotalPages] = useState<number>(1);
  const [projectSearch, setProjectSearch] = useState<string>("");
  const [showAddProject, setShowAddProject] = useState<boolean>(false);
  const [editingProjectId, setEditingProjectId] = useState<number | null>(null);
  const [newProject, setNewProject] = useState({
    title: "",
    client: "",
    year: "2026",
    tagline: "",
    description: "",
    coverImage: "",
    deliverablesText: "",
    categoryId: categories[0]?.id ?? 1,
    featured: true,
  });

  const [services, setServices] = useState<ServiceDTO[]>([]);
  const [servicesTotal, setServicesTotal] = useState<number>(0);
  const [servicePage, setServicePage] = useState<number>(1);
  const [serviceLimit, setServiceLimit] = useState<number>(4);
  const [serviceTotalPages, setServiceTotalPages] = useState<number>(1);
  const [serviceSearch, setServiceSearch] = useState<string>("");
  const [showAddService, setShowAddService] = useState<boolean>(false);
  const [editingServiceId, setEditingServiceId] = useState<number | null>(null);
  const [newService, setNewService] = useState({
    title: "",
    subtitle: "",
    priceFrom: "$990",
    turnaround: "1–2 Weeks",
    description: "",
    featuresText: "",
    iconName: "Palette",
    sortOrder: 0,
  });

  const [videos, setVideos] = useState<VideoReelDTO[]>([]);
  const [videosTotal, setVideosTotal] = useState<number>(0);
  const [videoPage, setVideoPage] = useState<number>(1);
  const [videoLimit, setVideoLimit] = useState<number>(5);
  const [videoTotalPages, setVideoTotalPages] = useState<number>(1);
  const [videoSearch, setVideoSearch] = useState<string>("");
  const [showAddVideo, setShowAddVideo] = useState<boolean>(false);
  const [editingVideoId, setEditingVideoId] = useState<number | null>(null);
  const [newVideo, setNewVideo] = useState({
    title: "",
    subtitle: "MOTION & 3D",
    client: "Printage Studio",
    duration: "01:00",
    posterUrl: "",
    videoUrl: "",
    description: "",
    sortOrder: 0,
  });

  const [reviews, setReviews] = useState<AdminTestimonialItem[]>([]);
  const [reviewFilter, setReviewFilter] = useState<"ALL" | "PENDING" | "PUBLISHED">("ALL");
  const [reviewPage, setReviewPage] = useState<number>(1);
  const [reviewLimit, setReviewLimit] = useState<number>(3);
  const [showAddReview, setShowAddReview] = useState<boolean>(false);
  const [editingReviewId, setEditingReviewId] = useState<number | null>(null);
  const [newReview, setNewReview] = useState({
    clientName: "",
    role: "Founder",
    company: "",
    rating: 5,
    quote: "",
    avatarUrl: "",
    featured: true,
  });

  const [promotions, setPromotions] = useState<PromotionDTO[]>([]);
  const [promoPage, setPromoPage] = useState<number>(1);
  const [promoLimit, setPromoLimit] = useState<number>(3);
  const [showAddPromo, setShowAddPromo] = useState<boolean>(false);
  const [newPromo, setNewPromo] = useState({
    title: "",
    badge: "LIMITED OFFER",
    discountText: "25% OFF",
    description: "",
    promoCode: "",
    imageUrl: "",
    ctaLabel: "Claim Offer Now",
    ctaHref: "/contact",
    active: true,
  });

  // Paginated Loaders (Supports 10,000+ Records with Custom Page Size)
  const loadProjectsPage = useCallback(
    async (
      pageNum: number,
      searchVal: string,
      showSpinner = false,
      limitOverride?: number
    ) => {
      if (showSpinner) setSectionLoading(true);
      try {
        const activeLimit = limitOverride ?? projectLimit;
        const params = new URLSearchParams({
          page: String(pageNum),
          limit: String(activeLimit),
          search: searchVal.trim(),
        });
        const res = await fetch(`/api/projects?${params.toString()}`);
        if (res.ok) {
          const d = await res.json();
          setProjects(d.projects || []);
          setProjectsTotal(Number(d.total ?? 0));
          setProjectPage(Number(d.page ?? pageNum));
          setProjectTotalPages(Number(d.totalPages ?? 1));
        }
      } finally {
        if (showSpinner) setSectionLoading(false);
      }
    },
    [projectLimit]
  );

  const loadServicesPage = useCallback(
    async (
      pageNum: number,
      searchVal: string,
      showSpinner = false,
      limitOverride?: number
    ) => {
      if (showSpinner) setSectionLoading(true);
      try {
        const activeLimit = limitOverride ?? serviceLimit;
        const params = new URLSearchParams({
          page: String(pageNum),
          limit: String(activeLimit),
          search: searchVal.trim(),
        });
        const res = await fetch(`/api/services?${params.toString()}`);
        if (res.ok) {
          const d = await res.json();
          setServices(d.services || []);
          setServicesTotal(Number(d.total ?? 0));
          setServicePage(Number(d.page ?? pageNum));
          setServiceTotalPages(Number(d.totalPages ?? 1));
        }
      } finally {
        if (showSpinner) setSectionLoading(false);
      }
    },
    [serviceLimit]
  );

  const loadVideosPage = useCallback(
    async (
      pageNum: number,
      searchVal: string,
      showSpinner = false,
      limitOverride?: number
    ) => {
      if (showSpinner) setSectionLoading(true);
      try {
        const activeLimit = limitOverride ?? videoLimit;
        const params = new URLSearchParams({
          page: String(pageNum),
          limit: String(activeLimit),
          search: searchVal.trim(),
        });
        const res = await fetch(`/api/videos?${params.toString()}`);
        if (res.ok) {
          const d = await res.json();
          setVideos(d.videos || []);
          setVideosTotal(Number(d.total ?? 0));
          setVideoPage(Number(d.page ?? pageNum));
          setVideoTotalPages(Number(d.totalPages ?? 1));
        }
      } finally {
        if (showSpinner) setSectionLoading(false);
      }
    },
    [videoLimit]
  );

  const loadCategories = useCallback(async () => {
    try {
      const res = await fetch("/api/categories");
      if (res.ok) {
        const d = await res.json();
        setMasterCategories(d.categories || []);
      }
    } catch {
      // ignore
    }
  }, []);

  const loadAllData = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setInitialLoading(true);
      try {
        const [inqRes, promoRes, revRes, statsRes, catRes] = await Promise.all([
          fetch("/api/inquiries"),
          fetch("/api/promotions"),
          fetch("/api/testimonials?all=1"),
          fetch("/api/admin/stats"),
          fetch("/api/categories"),
        ]);
        if (inqRes.ok) {
          const d = await inqRes.json();
          setInquiries(d.inquiries || []);
          setDbConnected(Boolean(d.dbConnected));
        }
        if (promoRes.ok) {
          const d = await promoRes.json();
          setPromotions(d.promotions || []);
        }
        if (revRes.ok) {
          const d = await revRes.json();
          setReviews(d.testimonials || []);
        }
        if (catRes.ok) {
          const d = await catRes.json();
          setMasterCategories(d.categories || []);
        }
        if (statsRes.ok) {
          const d = await statsRes.json();
          setStats({
            categoryBreakdown: d.categoryBreakdown || [],
            inquiryBreakdown: d.inquiryBreakdown || [],
            engagement: d.engagement || {
              designReactions: 0,
              designFeedbacks: 0,
              videoReactions: 0,
              videoFeedbacks: 0,
              totalInteractions: 0,
            },
          });
        }
        await Promise.all([
          loadProjectsPage(projectPage, projectSearch),
          loadServicesPage(servicePage, serviceSearch),
          loadVideosPage(videoPage, videoSearch),
        ]);
      } catch {
        setDbConnected(false);
        showToast("Could not connect to MySQL database.", "error", "Connection Error");
      } finally {
        setInitialLoading(false);
        setRefreshing(false);
      }
    },
    [
      loadProjectsPage,
      projectPage,
      projectSearch,
      loadServicesPage,
      servicePage,
      serviceSearch,
      loadVideosPage,
      videoPage,
      videoSearch,
      showToast,
    ]
  );

  useEffect(() => {
    if (session) {
      loadAllData(false);
    }
  }, [session, loadAllData]);

  // Shared Media Uploader with Dedicated UploadLoadingModal Progress
  const uploadFile = async (
    file: File,
    onSuccess: (url: string) => void,
    label: string,
    mediaType: "image" | "video" = "image"
  ) => {
    setUploadLoader({
      open: true,
      mediaType,
      fileName: file.name,
      progress: 24,
      label: `Uploading ${label}...`,
    });

    const tick = setInterval(() => {
      setUploadLoader((prev) => ({
        ...prev,
        progress: prev.progress < 88 ? prev.progress + 12 : prev.progress,
      }));
    }, 220);

    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");

      setUploadLoader((prev) => ({ ...prev, progress: 100 }));
      await new Promise((r) => setTimeout(r, 260));
      onSuccess(data.url);
      showToast(`${label} uploaded cleanly!`, "success", "Upload Complete");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : `${label} upload failed.`,
        "error",
        "Upload Failed"
      );
    } finally {
      clearInterval(tick);
      setUploadLoader((prev) => ({ ...prev, open: false, progress: 0 }));
    }
  };

  // Global Header Search Submit
  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = globalSearch.trim();
    if (!q) return;
    if (tab === "services") {
      setServiceSearch(q);
      loadServicesPage(1, q, true);
    } else if (tab === "videos") {
      setVideoSearch(q);
      loadVideosPage(1, q, true);
    } else {
      setTab("portfolio");
      setProjectSearch(q);
      loadProjectsPage(1, q, true);
    }
  };

  // CONFIRMED LOGOUT
  const handleConfirmLogout = () => {
    requestConfirm({
      variant: "logout",
      title: "Sign out of Printage Admin?",
      description:
        "You will be logged out and redirected to the studio sign-in screen.",
      confirmLabel: "Sign Out",
      action: async () => {
        await fetch("/api/auth/logout", { method: "POST" });
        setSession(null);
      },
    });
  };

  // INQUIRIES (Confirmed Status Update & Delete)
  const handleStatusChange = (item: InquiryItem, nextStatus: string) => {
    if (item.status === nextStatus) return;
    requestConfirm({
      variant: "edit",
      title: "Update inquiry status?",
      description: `Change "${item.name}" (${item.serviceType}) status to ${nextStatus}?`,
      confirmLabel: "Update",
      action: async () => {
        const res = await fetch(`/api/inquiries/${item.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: nextStatus }),
        });
        if (!res.ok) {
          showToast("Failed to update inquiry status.", "error");
          return;
        }
        setInquiries((prev) =>
          prev.map((x) => (x.id === item.id ? { ...x, status: nextStatus } : x))
        );
        showToast(`Status updated to ${nextStatus}.`);
      },
    });
  };

  const handleDeleteInquiry = (item: InquiryItem) => {
    requestConfirm({
      variant: "delete",
      title: "Are you sure delete this inquiry?",
      description: `If you delete "${item.name}"'s inquiry, you can't recover it.`,
      confirmLabel: "Delete",
      action: async () => {
        const res = await fetch(`/api/inquiries/${item.id}`, {
          method: "DELETE",
        });
        if (!res.ok) {
          showToast("Could not delete inquiry.", "error");
          return;
        }
        setInquiries((prev) => prev.filter((x) => x.id !== item.id));
        showToast("Client inquiry deleted.");
      },
    });
  };

  // DESIGN GALLERY CRUD
  const startEditProject = (p: ProjectDTO) => {
    setEditingProjectId(p.id);
    setNewProject({
      title: p.title,
      client: p.client,
      year: p.year,
      tagline: p.tagline,
      description: p.description,
      coverImage: p.coverImage,
      deliverablesText: p.deliverables.join(", "),
      categoryId: p.category?.id ?? categories[0]?.id ?? 1,
      featured: p.featured,
    });
    setShowAddProject(true);
  };

  const resetProjectForm = () => {
    setEditingProjectId(null);
    setShowAddProject(false);
    setNewProject({
      title: "",
      client: "",
      year: "2026",
      tagline: "",
      description: "",
      coverImage: "",
      deliverablesText: "",
      categoryId: categories[0]?.id ?? 1,
      featured: true,
    });
  };

  const handleSaveProjectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const isEdit = editingProjectId !== null;
    requestConfirm({
      variant: isEdit ? "edit" : "save",
      title: isEdit ? "Update this design work?" : "Publish new design work?",
      description: isEdit
        ? `Save updated details for "${newProject.title}" to MySQL?`
        : `Publish "${newProject.title}" to the live Printage Design Gallery?`,
      confirmLabel: isEdit ? "Update" : "Publish",
      action: async () => {
        const deliverables = newProject.deliverablesText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
        const url = isEdit
          ? `/api/projects/${editingProjectId}`
          : "/api/projects";
        const res = await fetch(url, {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...newProject, deliverables }),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || "Could not save design.", "error");
          return;
        }
        await loadProjectsPage(isEdit ? projectPage : 1, projectSearch);
        resetProjectForm();
        showToast(isEdit ? "Design updated!" : "New design published!");
      },
    });
  };

  const handleDeleteProject = (p: ProjectDTO) => {
    requestConfirm({
      variant: "delete",
      title: "Are you sure delete this design?",
      description: `If you delete "${p.title}", you can't recover it.`,
      confirmLabel: "Delete",
      action: async () => {
        const res = await fetch(`/api/projects/${p.id}`, { method: "DELETE" });
        if (!res.ok) {
          showToast("Failed to delete design.", "error");
          return;
        }
        await loadProjectsPage(projectPage, projectSearch);
        showToast(`Deleted "${p.title}".`);
      },
    });
  };

  // STUDIO PACKAGES CRUD
  const startEditService = (s: ServiceDTO) => {
    setEditingServiceId(s.id);
    setNewService({
      title: s.title,
      subtitle: s.subtitle,
      priceFrom: s.priceFrom,
      turnaround: s.turnaround,
      description: s.description,
      featuresText: s.features.join("\n"),
      iconName: s.iconName || "Palette",
      sortOrder: 0,
    });
    setShowAddService(true);
  };

  const resetServiceForm = () => {
    setEditingServiceId(null);
    setShowAddService(false);
    setNewService({
      title: "",
      subtitle: "",
      priceFrom: "$990",
      turnaround: "1–2 Weeks",
      description: "",
      featuresText: "",
      iconName: "Palette",
      sortOrder: servicesTotal + 1,
    });
  };

  const handleSaveServiceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const isEdit = editingServiceId !== null;
    requestConfirm({
      variant: isEdit ? "edit" : "save",
      title: isEdit ? "Update this studio package?" : "Publish new studio package?",
      description: isEdit
        ? `Save updated pricing (${newService.priceFrom}) for "${newService.title}"?`
        : `Publish "${newService.title}" (${newService.priceFrom}) to the website?`,
      confirmLabel: isEdit ? "Update" : "Publish",
      action: async () => {
        const features = newService.featuresText
          .split(/\r?\n|,/)
          .map((s) => s.trim())
          .filter(Boolean);
        const url = isEdit
          ? `/api/services/${editingServiceId}`
          : "/api/services";
        const res = await fetch(url, {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: newService.title,
            subtitle: newService.subtitle,
            priceFrom: newService.priceFrom,
            turnaround: newService.turnaround,
            description: newService.description,
            iconName: newService.iconName,
            sortOrder: Number(newService.sortOrder) || 0,
            features,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || "Could not save package.", "error");
          return;
        }
        await loadServicesPage(isEdit ? servicePage : 1, serviceSearch);
        resetServiceForm();
        showToast(isEdit ? "Studio package updated!" : "New package published!");
      },
    });
  };

  const handleDeleteService = (s: ServiceDTO) => {
    requestConfirm({
      variant: "delete",
      title: "Are you sure delete this package?",
      description: `If you delete "${s.title}", you can't recover it.`,
      confirmLabel: "Delete",
      action: async () => {
        const res = await fetch(`/api/services/${s.id}`, { method: "DELETE" });
        if (!res.ok) {
          showToast("Could not delete package.", "error");
          return;
        }
        await loadServicesPage(servicePage, serviceSearch);
        showToast(`Deleted "${s.title}".`);
      },
    });
  };

  // VIDEO REELS CRUD
  const startEditVideo = (v: VideoReelDTO) => {
    setEditingVideoId(v.id);
    setNewVideo({
      title: v.title,
      subtitle: v.subtitle,
      client: v.client,
      duration: v.duration,
      posterUrl: v.posterUrl,
      videoUrl: v.videoUrl,
      description: v.description,
      sortOrder: v.sortOrder,
    });
    setShowAddVideo(true);
  };

  const resetVideoForm = () => {
    setEditingVideoId(null);
    setShowAddVideo(false);
    setNewVideo({
      title: "",
      subtitle: "MOTION & 3D",
      client: "Printage Studio",
      duration: "01:00",
      posterUrl: "",
      videoUrl: "",
      description: "",
      sortOrder: videosTotal + 1,
    });
  };

  const handleSaveVideoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const isEdit = editingVideoId !== null;
    requestConfirm({
      variant: isEdit ? "edit" : "save",
      title: isEdit ? "Update this video reel?" : "Publish new video reel?",
      description: isEdit
        ? `Save changes to "${newVideo.title}"?`
        : `Publish "${newVideo.title}" (${newVideo.duration}) to the live Video Gallery?`,
      confirmLabel: isEdit ? "Update" : "Publish",
      action: async () => {
        const url = isEdit ? `/api/videos/${editingVideoId}` : "/api/videos";
        const res = await fetch(url, {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newVideo),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || "Could not save video reel.", "error");
          return;
        }
        await loadVideosPage(isEdit ? videoPage : 1, videoSearch);
        resetVideoForm();
        showToast(isEdit ? "Video reel updated!" : "New video reel published!");
      },
    });
  };

  const handleDeleteVideo = (v: VideoReelDTO) => {
    requestConfirm({
      variant: "delete",
      title: "Are you sure delete this video?",
      description: `If you delete "${v.title}", you can't recover it.`,
      confirmLabel: "Delete",
      action: async () => {
        const res = await fetch(`/api/videos/${v.id}`, { method: "DELETE" });
        if (!res.ok) {
          showToast("Failed to delete video reel.", "error");
          return;
        }
        await loadVideosPage(videoPage, videoSearch);
        showToast(`Deleted "${v.title}".`);
      },
    });
  };

  // CLIENT REVIEWS CRUD & MODERATION
  const startEditReview = (r: AdminTestimonialItem) => {
    setEditingReviewId(r.id);
    const existingImg =
      r.avatarBg && (r.avatarBg.startsWith("/") || r.avatarBg.startsWith("http"))
        ? r.avatarBg
        : "";
    setNewReview({
      clientName: r.clientName,
      role: r.role,
      company: r.company,
      rating: r.rating,
      quote: r.quote,
      avatarUrl: existingImg,
      featured: r.featured,
    });
    setShowAddReview(true);
  };

  const resetReviewForm = () => {
    setEditingReviewId(null);
    setShowAddReview(false);
    setNewReview({
      clientName: "",
      role: "Founder",
      company: "",
      rating: 5,
      quote: "",
      avatarUrl: "",
      featured: true,
    });
  };

  const handleSaveReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const isEdit = editingReviewId !== null;
    requestConfirm({
      variant: isEdit ? "edit" : "save",
      title: isEdit ? "Update client review?" : "Save new client review?",
      description: isEdit
        ? `Save changes to "${newReview.clientName}"'s review?`
        : `Add ${newReview.rating}-star review by "${newReview.clientName}"?`,
      confirmLabel: isEdit ? "Update" : "Save",
      action: async () => {
        const url = isEdit
          ? `/api/testimonials/${editingReviewId}`
          : "/api/testimonials";
        const res = await fetch(url, {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newReview),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || "Could not save review.", "error");
          return;
        }
        const revRes = await fetch("/api/testimonials?all=1");
        if (revRes.ok) {
          const d = await revRes.json();
          setReviews(d.testimonials || []);
        }
        resetReviewForm();
        showToast(isEdit ? "Review updated!" : "Review saved!");
      },
    });
  };

  const handleToggleReviewPublish = (r: AdminTestimonialItem) => {
    const nextState = !r.featured;
    requestConfirm({
      variant: "edit",
      title: nextState ? "Approve & publish review?" : "Hide review from site?",
      description: nextState
        ? `Publish "${r.clientName}"'s review live on Printage DIGITAL?`
        : `Hide "${r.clientName}"'s review from public visitors?`,
      confirmLabel: nextState ? "Approve" : "Hide",
      action: async () => {
        const res = await fetch(`/api/testimonials/${r.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ featured: nextState }),
        });
        if (!res.ok) {
          showToast("Failed to update review visibility.", "error");
          return;
        }
        setReviews((prev) =>
          prev.map((x) => (x.id === r.id ? { ...x, featured: nextState } : x))
        );
        showToast(
          nextState
            ? `Approved review by ${r.clientName}.`
            : `Hidden review by ${r.clientName}.`
        );
      },
    });
  };

  const handleDeleteReview = (r: AdminTestimonialItem) => {
    requestConfirm({
      variant: "delete",
      title: "Are you sure delete this review?",
      description: `If you delete "${r.clientName}"'s review, you can't recover it.`,
      confirmLabel: "Delete",
      action: async () => {
        const res = await fetch(`/api/testimonials/${r.id}`, {
          method: "DELETE",
        });
        if (!res.ok) {
          showToast("Failed to delete review.", "error");
          return;
        }
        setReviews((prev) => prev.filter((x) => x.id !== r.id));
        showToast("Client review deleted.");
      },
    });
  };

  // ADS & DISCOUNTS CRUD
  const handleCreatePromoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    requestConfirm({
      variant: "save",
      title: "Save promotional offer?",
      description: `Save "${newPromo.title}" (${newPromo.discountText})${
        newPromo.active ? " and activate it on the homepage?" : "?"
      }`,
      confirmLabel: "Save Offer",
      action: async () => {
        const res = await fetch("/api/promotions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newPromo),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || "Could not save offer.", "error");
          return;
        }
        const promoRes = await fetch("/api/promotions");
        if (promoRes.ok) {
          const d = await promoRes.json();
          setPromotions(d.promotions || []);
        }
        setShowAddPromo(false);
        setNewPromo({
          title: "",
          badge: "LIMITED OFFER",
          discountText: "25% OFF",
          description: "",
          promoCode: "",
          imageUrl: "",
          ctaLabel: "Claim Offer Now",
          ctaHref: "/contact",
          active: true,
        });
        showToast("Promotional offer saved!");
      },
    });
  };

  const handleTogglePromo = (promo: PromotionDTO) => {
    const nextActive = !promo.active;
    requestConfirm({
      variant: "edit",
      title: nextActive ? "Activate offer banner?" : "Pause offer banner?",
      description: nextActive
        ? `Show "${promo.title}" live on the homepage?`
        : `Pause "${promo.title}" so it stops appearing on the homepage?`,
      confirmLabel: nextActive ? "Activate" : "Pause",
      action: async () => {
        const res = await fetch(`/api/promotions/${promo.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ active: nextActive }),
        });
        if (!res.ok) {
          showToast("Failed to update promotion.", "error");
          return;
        }
        const promoRes = await fetch("/api/promotions");
        if (promoRes.ok) {
          const d = await promoRes.json();
          setPromotions(d.promotions || []);
        }
        showToast(
          nextActive ? `"${promo.title}" is now ACTIVE.` : `"${promo.title}" paused.`
        );
      },
    });
  };

  const handleDeletePromo = (promo: PromotionDTO) => {
    requestConfirm({
      variant: "delete",
      title: "Are you sure delete this offer?",
      description: `If you delete "${promo.title}", you can't recover it.`,
      confirmLabel: "Delete",
      action: async () => {
        const res = await fetch(`/api/promotions/${promo.id}`, {
          method: "DELETE",
        });
        if (!res.ok) {
          showToast("Failed to delete offer.", "error");
          return;
        }
        setPromotions((prev) => prev.filter((p) => p.id !== promo.id));
        showToast("Promotional offer deleted.");
      },
    });
  };

  if (!session) {
    return <AuthScreen onSuccess={(user) => setSession(user)} />;
  }

  const newInquiriesCount = inquiries.filter((i) => i.status === "NEW").length;
  const pendingReviewsCount = reviews.filter((r) => !r.featured).length;
  const totalAlerts = newInquiriesCount + pendingReviewsCount;

  const filteredInquiries =
    inquiryFilter === "ALL"
      ? inquiries
      : inquiries.filter((i) => i.status === inquiryFilter);
  const inquiryTotalPages = Math.max(
    1,
    Math.ceil(filteredInquiries.length / inquiryLimit)
  );
  const safeInquiryPage = Math.min(inquiryPage, inquiryTotalPages);
  const paginatedInquiries = filteredInquiries.slice(
    (safeInquiryPage - 1) * inquiryLimit,
    safeInquiryPage * inquiryLimit
  );

  const filteredReviews =
    reviewFilter === "ALL"
      ? reviews
      : reviewFilter === "PENDING"
      ? reviews.filter((r) => !r.featured)
      : reviews.filter((r) => r.featured);
  const reviewTotalPages = Math.max(
    1,
    Math.ceil(filteredReviews.length / reviewLimit)
  );
  const safeReviewPage = Math.min(reviewPage, reviewTotalPages);
  const paginatedReviews = filteredReviews.slice(
    (safeReviewPage - 1) * reviewLimit,
    safeReviewPage * reviewLimit
  );

  const promoTotalPages = Math.max(
    1,
    Math.ceil(promotions.length / promoLimit)
  );
  const safePromoPage = Math.min(promoPage, promoTotalPages);
  const paginatedPromotions = promotions.slice(
    (safePromoPage - 1) * promoLimit,
    safePromoPage * promoLimit
  );

  const NAV_ITEMS: {
    id: AdminTab;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: number;
  }[] = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "master", label: "Master Files", icon: Layers },
    {
      id: "inquiries",
      label: "Inquiries",
      icon: Inbox,
      badge: newInquiriesCount > 0 ? newInquiriesCount : undefined,
    },
    { id: "portfolio", label: "Designs", icon: FolderKanban },
    { id: "services", label: "Packages", icon: Briefcase },
    { id: "videos", label: "Videos", icon: Film },
    {
      id: "reviews",
      label: "Reviews",
      icon: Star,
      badge: pendingReviewsCount > 0 ? pendingReviewsCount : undefined,
    },
    { id: "promotions", label: "Offers", icon: Tag },
  ];

  return (
    <div className="min-h-screen w-full bg-[#EFF3F1] pb-4 text-[#0F172A]">
      {/* UNIQUE ANIMATED TOP-RIGHT TOAST ALERT WITH PROGRESS BAR */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, x: 48, y: -10, scale: 0.94 }}
            animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 48, scale: 0.94 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            className="fixed right-4 top-4 z-[150] w-[calc(100vw-32px)] max-w-sm overflow-hidden rounded-[12px] border border-slate-200 bg-white shadow-[0_20px_50px_rgba(15,23,42,0.18)] sm:right-6 sm:top-6"
          >
            <div className="flex items-start gap-3 p-4">
              <div
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px]",
                  toast.type === "success"
                    ? "bg-[#EBF7E3] text-[#118A36]"
                    : "bg-rose-50 text-rose-600"
                )}
              >
                {toast.type === "success" ? (
                  <CheckCircle2 className="h-5 w-5" />
                ) : (
                  <AlertCircle className="h-5 w-5" />
                )}
              </div>
              <div className="min-w-0 flex-1 pr-4">
                <div className="text-xs font-extrabold text-[#0F172A]">
                  {toast.title}
                </div>
                <div className="mt-0.5 text-xs font-medium text-slate-500">
                  {toast.message}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setToast(null)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            {/* Animated Auto-Dismiss Progress Bar */}
            <motion.div
              initial={{ scaleX: 1 }}
              animate={{ scaleX: 0 }}
              transition={{ duration: 4.2, ease: "linear" }}
              style={{ transformOrigin: "left" }}
              className={cn(
                "h-1 w-full",
                toast.type === "success" ? "bg-[#118A36]" : "bg-rose-500"
              )}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileNavOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileNavOpen(false)}
              className="fixed inset-0 z-[90] bg-slate-900/50 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 30 }}
              className="fixed bottom-0 left-0 top-0 z-[100] flex w-[260px] flex-col justify-between bg-white p-5 shadow-2xl lg:hidden"
            >
              <div>
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <BrandLogo size="sm" variant="default" />
                  <button
                    type="button"
                    onClick={() => setMobileNavOpen(false)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <nav className="mt-4 space-y-1.5">
                  {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const active = tab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setTab(item.id);
                          setMobileNavOpen(false);
                        }}
                        className={cn(
                          "flex w-full items-center justify-between rounded-[10px] px-3.5 py-2.5 text-xs font-bold transition",
                          active
                            ? "bg-[#118A36] text-white shadow-sm"
                            : "text-slate-600 hover:bg-slate-100"
                        )}
                      >
                        <span className="flex items-center gap-3">
                          <Icon className="h-4 w-4" />
                          {item.label}
                        </span>
                        {item.badge !== undefined && (
                          <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold text-[#0F172A]">
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </nav>
              </div>
              <div className="space-y-2 border-t border-slate-100 pt-4">
                <Link
                  href="/"
                  className="flex w-full items-center justify-center gap-2 rounded-[8px] border border-slate-200 py-2 text-xs font-bold text-[#1D2B4F]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Live Website
                </Link>
                <button
                  type="button"
                  onClick={handleConfirmLogout}
                  className="flex w-full items-center justify-center gap-2 rounded-[8px] bg-rose-50 py-2 text-xs font-bold text-rose-600"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* ================================================================== */}
      {/* 1. COMPACT FULL-WIDTH PRINTAGE GREEN HEADER BANNER                 */}
      {/* ================================================================== */}
      <header className="relative w-full overflow-hidden bg-gradient-to-r from-[#064E29] via-[#0B5D24] to-[#0D722B] pb-16 pt-3 text-white shadow-sm">
        {/* Subtle Top-Left Curved Lime Accent Orb */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-14 -top-20 h-44 w-52 rounded-full bg-gradient-to-br from-[#7AC143] via-[#5EA82F] to-[#118A36] opacity-90"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#7AC143]/10 blur-3xl"
        />

        <div className="relative z-10 flex w-full items-center justify-between gap-4 px-4 sm:px-7">
          {/* Left: Mobile Toggle + Brand Logo Over Orb */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open menu"
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15 text-white lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <BrandLogo size="sm" variant="white" />
          </div>

          {/* Center-Left Top Nav Links (Desktop) */}
          <nav className="hidden items-center gap-1 xl:flex">
            {NAV_ITEMS.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={cn(
                    "relative rounded-full px-3.5 py-1.5 text-xs font-bold transition",
                    active
                      ? "bg-white/15 text-white shadow-sm"
                      : "text-emerald-100/80 hover:text-white"
                  )}
                >
                  {item.label}
                  {item.badge !== undefined && (
                    <span className="ml-1.5 rounded-full bg-amber-400 px-1.5 py-0.2 text-[9px] font-black text-[#0F172A]">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right: Crisp White Search Bar + Refresh + Bell + Profile */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <form
              onSubmit={handleGlobalSearch}
              className="relative hidden md:block md:w-64 lg:w-72"
            >
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search studio..."
                className="w-full rounded-[10px] bg-white py-2 pl-10 pr-4 text-xs font-semibold text-[#0F172A] shadow-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7AC143]"
              />
            </form>

            <ThemeToggle className="h-9 w-9 bg-white/12 text-white transition hover:bg-white/25" />

            <button
              type="button"
              onClick={() => loadAllData(true)}
              disabled={refreshing}
              title="Refresh MySQL Data"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/12 text-white transition hover:bg-white/25"
            >
              <RefreshCw className={cn("h-4 w-4", refreshing && "animate-spin")} />
            </button>

            <button
              type="button"
              onClick={() =>
                setTab(pendingReviewsCount > 0 ? "reviews" : "inquiries")
              }
              title="Pending Reviews & Inquiries"
              className="relative flex h-9 w-9 items-center justify-center rounded-full bg-white/12 text-white transition hover:bg-white/25"
            >
              <Bell className="h-4 w-4" />
              {totalAlerts > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-400 px-1 text-[9px] font-black text-[#0F172A]">
                  {totalAlerts}
                </span>
              )}
            </button>

            <span
              className={cn(
                "hidden items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-extrabold sm:inline-flex",
                dbConnected
                  ? "bg-white/15 text-[#D9F99D]"
                  : "bg-rose-500/80 text-white"
              )}
            >
              <Database className="h-3 w-3" />
              {dbConnected ? "MySQL" : "Offline"}
            </span>

            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-xs font-black text-[#0B5D24] shadow ring-2 ring-[#7AC143]">
              {session.name
                .split(" ")
                .map((n) => n[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </div>

            <button
              type="button"
              onClick={handleConfirmLogout}
              title="Sign Out"
              aria-label="Sign Out"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/12 text-white transition hover:bg-rose-600"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* ================================================================== */}
      {/* 2. FLOATING FULL-WIDTH WORKSPACE OVERLAPPING THE GREEN HEADER      */}
      {/* ================================================================== */}
      <div className="relative z-20 -mt-12 flex w-full gap-4 px-4 sm:px-6">
        {/* LEFT FLOATING SLIM ICON RAIL WITH HOVER TOOLTIPS (Fits 100% in Viewport) */}
        <aside className="sticky top-4 hidden h-[calc(100vh-88px)] w-[70px] shrink-0 flex-col items-center justify-between rounded-[14px] border border-slate-200/70 bg-white py-3.5 shadow-[0_10px_30px_rgba(15,23,42,0.06)] lg:flex">
          <div className="flex flex-col items-center gap-2.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <div key={item.id} className="group relative">
                  <motion.button
                    whileHover={{ scale: 1.07 }}
                    whileTap={{ scale: 0.94 }}
                    type="button"
                    aria-label={item.label}
                    onClick={() => setTab(item.id)}
                    className={cn(
                      "relative flex h-10 w-10 items-center justify-center rounded-[10px] transition-all",
                      active
                        ? "bg-[#118A36] text-white shadow-[0_6px_16px_rgba(17,138,54,0.3)]"
                        : "bg-[#F4F7F5] text-slate-500 hover:bg-[#EBF7E3] hover:text-[#118A36]"
                    )}
                  >
                    <Icon className="h-[17px] w-[17px]" />
                    {item.badge !== undefined && (
                      <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-400 px-1 text-[9px] font-black text-[#0F172A] ring-2 ring-white">
                        {item.badge}
                      </span>
                    )}
                  </motion.button>
                  {/* Clean User-Friendly Hover Tooltip */}
                  <span className="pointer-events-none absolute left-full top-1/2 z-40 ml-2.5 -translate-y-1/2 whitespace-nowrap rounded-[6px] bg-[#1D2B4F] px-2.5 py-1 text-[11px] font-bold text-white opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100">
                    {item.label}
                  </span>
                </div>
              );
            })}

            <div className="group relative mt-1">
              <Link
                href="/"
                aria-label="View Live Website"
                className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#F4F7F5] text-[#1D2B4F] transition hover:bg-[#1D2B4F] hover:text-white"
              >
                <ExternalLink className="h-[16px] w-[16px]" />
              </Link>
              <span className="pointer-events-none absolute left-full top-1/2 z-40 ml-2.5 -translate-y-1/2 whitespace-nowrap rounded-[6px] bg-[#1D2B4F] px-2.5 py-1 text-[11px] font-bold text-white opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100">
                Live Website
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleConfirmLogout}
            className="rounded-[8px] bg-[#F4F7F5] px-2 py-1.5 text-[10px] font-extrabold text-[#1D2B4F] transition hover:bg-rose-600 hover:text-white"
          >
            Log out
          </button>
        </aside>

        {/* MAIN FLOATING CONTENT AREA */}
        <main className="min-w-0 flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
            >
              {/* ========================================================== */}
              {/* TAB 1: DASHBOARD (Exact Reference Cards + Right Panel!)    */}
              {/* ========================================================== */}
              {tab === "dashboard" && (
                <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
                  {/* LEFT / CENTER 8 COLUMNS */}
                  <div className="space-y-5 xl:col-span-8">
                    {/* Row 1: Two Real MySQL Animated Bar Chart Cards */}
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                      {/* Chart Card 1: Real Designs by Category from MySQL */}
                      <div className="rounded-[16px] border border-slate-200/70 bg-white p-5 shadow-[0_10px_28px_rgba(15,23,42,0.06)]">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="font-sans text-sm font-extrabold text-[#0F172A]">
                              Designs by Category
                            </h3>
                            <p className="text-[11px] font-medium text-slate-400">
                              Live portfolio distribution from MySQL
                            </p>
                          </div>
                          <span className="rounded-full bg-[#EBF7E3] px-2.5 py-0.5 text-[10px] font-extrabold text-[#118A36]">
                            {projectsTotal.toLocaleString()} Total
                          </span>
                        </div>
                        {(() => {
                          const maxCat = Math.max(
                            1,
                            ...stats.categoryBreakdown.map((c) => c.count)
                          );
                          return (
                            <div className="mt-5 flex h-36 items-end justify-around gap-3 px-2">
                              {stats.categoryBreakdown.length === 0 ? (
                                <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">
                                  No categories yet
                                </div>
                              ) : (
                                stats.categoryBreakdown.map((cat, i) => {
                                  const barPx =
                                    cat.count === 0
                                      ? 8
                                      : Math.max(
                                          18,
                                          Math.round((cat.count / maxCat) * 92)
                                        );
                                  const isTop =
                                    cat.count > 0 && cat.count === maxCat;
                                  return (
                                    <div
                                      key={cat.id}
                                      className="flex h-full flex-1 flex-col items-center justify-end gap-1.5"
                                    >
                                      <span className="text-[11px] font-extrabold text-[#0F172A]">
                                        {cat.count}
                                      </span>
                                      <motion.div
                                        initial={{ height: 0 }}
                                        animate={{ height: barPx }}
                                        transition={{
                                          duration: 0.55,
                                          delay: i * 0.06,
                                          ease: [0.22, 1, 0.36, 1],
                                        }}
                                        className={cn(
                                          "w-full max-w-[34px] rounded-t-[6px]",
                                          isTop
                                            ? "bg-gradient-to-t from-[#0B5D24] to-[#118A36] shadow-sm"
                                            : "bg-[#CFE8D7] hover:bg-[#7AC143]"
                                        )}
                                      />
                                      <span className="max-w-[74px] truncate text-center text-[10px] font-bold text-slate-500">
                                        {cat.name.split(" ")[0]}
                                      </span>
                                    </div>
                                  );
                                })
                              )}
                            </div>
                          );
                        })()}
                      </div>

                      {/* Chart Card 2: Real Content & Inquiry Status from MySQL */}
                      <div className="rounded-[16px] border border-slate-200/70 bg-white p-5 shadow-[0_10px_28px_rgba(15,23,42,0.06)]">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="font-sans text-sm font-extrabold text-[#0F172A]">
                              Studio Content &amp; Inquiries
                            </h3>
                            <p className="text-[11px] font-medium text-slate-400">
                              Real-time records stored in MySQL
                            </p>
                          </div>
                          <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-600">
                            Live DB
                          </span>
                        </div>
                        {(() => {
                          const contentBars = [
                            {
                              label: "Designs",
                              count: projectsTotal,
                              color: "bg-[#118A36]",
                            },
                            {
                              label: "Packages",
                              count: servicesTotal,
                              color: "bg-[#1D2B4F]",
                            },
                            {
                              label: "Videos",
                              count: videosTotal,
                              color: "bg-[#F59E0B]",
                            },
                            {
                              label: "Reviews",
                              count: reviews.length,
                              color: "bg-[#0F766E]",
                            },
                            {
                              label: "Briefs",
                              count: inquiries.length,
                              color: "bg-[#EA580C]",
                            },
                            {
                              label: "Offers",
                              count: promotions.length,
                              color: "bg-[#7AC143]",
                            },
                          ];
                          const maxVal = Math.max(
                            1,
                            ...contentBars.map((b) => b.count)
                          );
                          return (
                            <div className="mt-5 flex h-36 items-end justify-around gap-2.5 px-1">
                              {contentBars.map((bar, i) => {
                                const barPx =
                                  bar.count === 0
                                    ? 8
                                    : Math.max(
                                        18,
                                        Math.round((bar.count / maxVal) * 92)
                                      );
                                return (
                                  <div
                                    key={bar.label}
                                    className="flex h-full flex-1 flex-col items-center justify-end gap-1.5"
                                  >
                                    <span className="text-[11px] font-extrabold text-[#0F172A]">
                                      {bar.count}
                                    </span>
                                    <motion.div
                                      initial={{ height: 0 }}
                                      animate={{ height: barPx }}
                                      transition={{
                                        duration: 0.55,
                                        delay: i * 0.05,
                                        ease: [0.22, 1, 0.36, 1],
                                      }}
                                      className={cn(
                                        "w-full max-w-[26px] rounded-t-[6px] shadow-sm",
                                        bar.count === 0 ? "bg-slate-200" : bar.color
                                      )}
                                    />
                                    <span className="text-[10px] font-bold text-slate-500">
                                      {bar.label}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          );
                        })()}
                      </div>
                    </div>

                    {/* Row 2: 4-Metric Studio Summary Card with Colored Progress Bars (Reference Style) */}
                    <div className="rounded-[18px] bg-white p-5 shadow-[0_14px_38px_rgba(15,23,42,0.07)]">
                      <h3 className="font-sans text-sm font-extrabold text-[#0F172A]">
                        Studio Live Summary
                      </h3>
                      <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                        {[
                          {
                            label: "Design Works",
                            value: projectsTotal.toLocaleString(),
                            icon: FolderKanban,
                            iconBg: "bg-[#EBF7E3] text-[#118A36]",
                            bar: "bg-[#118A36]",
                            pct: "84%",
                            target: "portfolio" as AdminTab,
                          },
                          {
                            label: "Packages",
                            value: servicesTotal.toLocaleString(),
                            icon: Briefcase,
                            iconBg: "bg-indigo-50 text-[#1D2B4F]",
                            bar: "bg-[#1D2B4F]",
                            pct: "72%",
                            target: "services" as AdminTab,
                          },
                          {
                            label: "Video Reels",
                            value: videosTotal.toLocaleString(),
                            icon: Film,
                            iconBg: "bg-amber-50 text-amber-600",
                            bar: "bg-amber-500",
                            pct: "65%",
                            target: "videos" as AdminTab,
                          },
                          {
                            label: "Client Briefs",
                            value: inquiries.length.toLocaleString(),
                            icon: Inbox,
                            iconBg: "bg-rose-50 text-rose-600",
                            bar: "bg-rose-500",
                            pct: "78%",
                            target: "inquiries" as AdminTab,
                          },
                        ].map((stat) => {
                          const Icon = stat.icon;
                          return (
                            <button
                              key={stat.label}
                              type="button"
                              onClick={() => setTab(stat.target)}
                              className="group rounded-[12px] border border-slate-100 bg-[#FAFDFB] p-3.5 text-left transition hover:border-slate-200 hover:bg-white hover:shadow-sm"
                            >
                              <div className="flex items-center gap-2.5">
                                <span
                                  className={cn(
                                    "flex h-9 w-9 items-center justify-center rounded-[10px]",
                                    stat.iconBg
                                  )}
                                >
                                  <Icon className="h-4 w-4" />
                                </span>
                                <div>
                                  <div className="text-[11px] font-semibold text-slate-400">
                                    {stat.label}
                                  </div>
                                  <div className="font-sans text-lg font-black text-[#0F172A]">
                                    {stat.value}
                                  </div>
                                </div>
                              </div>
                              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{ width: stat.pct }}
                                  transition={{ duration: 0.7 }}
                                  className={cn("h-full rounded-full", stat.bar)}
                                />
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Row 3: Compact Active Recent Designs Showcase Card */}
                    <div className="rounded-[14px] border border-slate-200/70 bg-white p-4 shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
                      <div className="flex items-center justify-between">
                        <h3 className="font-sans text-sm font-extrabold text-[#0F172A]">
                          Active Studio Designs
                        </h3>
                        <button
                          type="button"
                          onClick={() => setTab("portfolio")}
                          className="text-xs font-bold text-[#118A36] hover:underline"
                        >
                          Check All →
                        </button>
                      </div>

                      <div className="mt-3.5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                        {projects.slice(0, 4).map((p, idx) => (
                          <motion.div
                            key={p.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.05 }}
                            whileHover={{ y: -3 }}
                            className="group overflow-hidden rounded-[10px] border border-slate-200/80 bg-[#FAFDFB] transition hover:border-[#118A36]/50 hover:bg-white hover:shadow-md"
                          >
                            <div className="aspect-[16/10] overflow-hidden bg-slate-100">
                              <img
                                src={p.coverImage}
                                alt={p.title}
                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                              />
                            </div>
                            <div className="p-2.5">
                              <div className="truncate text-xs font-extrabold text-[#0F172A]">
                                {p.title}
                              </div>
                              <div className="mt-0.5 flex items-center justify-between text-[10.5px] font-medium text-slate-400">
                                <span className="truncate">{p.client}</span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setTab("portfolio");
                                    startEditProject(p);
                                  }}
                                  className="rounded p-1 text-[#118A36] hover:bg-[#EBF7E3]"
                                  aria-label={`Edit ${p.title}`}
                                >
                                  <Pencil className="h-3 w-3" />
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* RIGHT 4 COLUMNS: 100% Real MySQL Breakdown, Engagement & Latest Briefs */}
                  <div className="flex flex-col justify-between gap-5 rounded-[16px] border border-slate-200/70 bg-white p-5 shadow-[0_10px_28px_rgba(15,23,42,0.06)] xl:col-span-4">
                    <div className="space-y-5">
                      {/* 1. Real Category Breakdown */}
                      <div>
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-sans text-sm font-extrabold text-[#0F172A]">
                              Portfolio Breakdown
                            </h3>
                            <p className="text-[11px] text-slate-400">
                              Real designs per category in MySQL
                            </p>
                          </div>
                          <MapPin className="h-4 w-4 text-[#118A36]" />
                        </div>

                        <div className="mt-4 space-y-3">
                          {stats.categoryBreakdown.map((cat, idx) => (
                            <div key={cat.id} className="space-y-1">
                              <div className="flex items-center justify-between text-xs">
                                <div className="flex items-center gap-2">
                                  <span
                                    className={cn(
                                      "h-2.5 w-2.5 rounded-full",
                                      CATEGORY_DOT_COLORS[
                                        idx % CATEGORY_DOT_COLORS.length
                                      ]
                                    )}
                                  />
                                  <span className="font-bold text-slate-700">
                                    {cat.name}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2.5">
                                  <span className="font-semibold text-slate-400">
                                    {cat.count}
                                  </span>
                                  <span className="w-11 text-right font-extrabold text-[#0F172A]">
                                    {cat.share}%
                                  </span>
                                </div>
                              </div>
                              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{ width: `${cat.share}%` }}
                                  transition={{ duration: 0.6, delay: idx * 0.05 }}
                                  className={cn(
                                    "h-full rounded-full",
                                    CATEGORY_DOT_COLORS[
                                      idx % CATEGORY_DOT_COLORS.length
                                    ]
                                  )}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* 2. Real Visitor Reactions & Feedback Counts */}
                      <div className="rounded-[12px] border border-slate-100 bg-[#F8FAFC] p-3.5">
                        <div className="mb-2.5 flex items-center justify-between">
                          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1D2B4F]">
                            Live Visitor Engagement
                          </span>
                          <span className="rounded bg-[#EBF7E3] px-2 py-0.5 text-[10px] font-extrabold text-[#118A36]">
                            {stats.engagement.totalInteractions} Total
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-2.5 text-center">
                          <div className="rounded-[8px] bg-white p-2.5 shadow-sm">
                            <div className="text-base font-black text-[#118A36]">
                              {stats.engagement.designReactions}
                            </div>
                            <div className="text-[10px] font-semibold text-slate-500">
                              Design Reacts
                            </div>
                          </div>
                          <div className="rounded-[8px] bg-white p-2.5 shadow-sm">
                            <div className="text-base font-black text-[#1D2B4F]">
                              {stats.engagement.designFeedbacks}
                            </div>
                            <div className="text-[10px] font-semibold text-slate-500">
                              Design Feedback
                            </div>
                          </div>
                          <div className="rounded-[8px] bg-white p-2.5 shadow-sm">
                            <div className="text-base font-black text-amber-600">
                              {stats.engagement.videoReactions}
                            </div>
                            <div className="text-[10px] font-semibold text-slate-500">
                              Video Reacts
                            </div>
                          </div>
                          <div className="rounded-[8px] bg-white p-2.5 shadow-sm">
                            <div className="text-base font-black text-teal-700">
                              {stats.engagement.videoFeedbacks}
                            </div>
                            <div className="text-[10px] font-semibold text-slate-500">
                              Video Feedback
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* 3. Latest Client Inquiry Preview */}
                      <div className="border-t border-slate-100 pt-3">
                        <div className="mb-2 flex items-center justify-between">
                          <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                            Latest Inquiries
                          </span>
                          <button
                            type="button"
                            onClick={() => setTab("inquiries")}
                            className="text-[11px] font-bold text-[#118A36] hover:underline"
                          >
                            View All
                          </button>
                        </div>
                        {inquiries.length === 0 ? (
                          <p className="text-xs text-slate-400">
                            No inquiries submitted yet.
                          </p>
                        ) : (
                          <div className="space-y-2">
                            {inquiries.slice(0, 2).map((inq) => (
                              <div
                                key={inq.id}
                                className="flex items-center justify-between rounded-[8px] border border-slate-100 bg-[#FAFDFB] px-3 py-2 text-xs"
                              >
                                <div className="min-w-0">
                                  <div className="truncate font-bold text-[#0F172A]">
                                    {inq.name}
                                  </div>
                                  <div className="truncate text-[10px] text-slate-500">
                                    {inq.serviceType} • {inq.budget}
                                  </div>
                                </div>
                                <span className="ml-2 shrink-0 rounded bg-[#EBF7E3] px-2 py-0.5 text-[9.5px] font-extrabold text-[#118A36]">
                                  {inq.status}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Quick Action Buttons */}
                    <div className="space-y-2 border-t border-slate-100 pt-4">
                      <button
                        type="button"
                        onClick={() => {
                          setTab("portfolio");
                          setEditingProjectId(null);
                          setShowAddProject(true);
                        }}
                        className="flex w-full items-center justify-center gap-2 rounded-[8px] bg-[#118A36] py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#0B5D24]"
                      >
                        <Plus className="h-4 w-4" />
                        Upload New Design Work
                      </button>
                      <button
                        type="button"
                        onClick={() => setTab("reviews")}
                        className="flex w-full items-center justify-center gap-2 rounded-[8px] border border-slate-200 bg-white py-2.5 text-xs font-bold text-[#1D2B4F] transition hover:border-[#118A36] hover:text-[#118A36]"
                      >
                        Moderate Reviews ({pendingReviewsCount} pending)
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* ========================================================== */}
              {/* TAB: MASTER FILES DIRECTORY & CATEGORIES MASTER            */}
              {/* ========================================================== */}
              {tab === "master" && (
                <MasterFilesPanel
                  categories={masterCategories}
                  counts={{
                    projects: projectsTotal,
                    services: servicesTotal,
                    videos: videosTotal,
                    reviews: reviews.length,
                    promotions: promotions.length,
                  }}
                  onCategoriesChanged={async () => {
                    await loadCategories();
                    await loadAllData(true);
                  }}
                  onOpenMasterTab={(target, openCreate) => {
                    setTab(target);
                    if (openCreate) {
                      if (target === "portfolio") {
                        setEditingProjectId(null);
                        setShowAddProject(true);
                      } else if (target === "services") {
                        setEditingServiceId(null);
                        setShowAddService(true);
                      } else if (target === "videos") {
                        setEditingVideoId(null);
                        setShowAddVideo(true);
                      } else if (target === "reviews") {
                        setEditingReviewId(null);
                        setShowAddReview(true);
                      } else if (target === "promotions") {
                        setShowAddPromo(true);
                      }
                    }
                  }}
                  onRequestConfirm={requestConfirm}
                  onShowToast={showToast}
                />
              )}

              {/* ========================================================== */}
              {/* TAB 2: CLIENT INQUIRIES                                    */}
              {/* ========================================================== */}
              {tab === "inquiries" && (
                <div className="rounded-[18px] bg-white p-6 shadow-[0_14px_38px_rgba(15,23,42,0.07)] space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <h2 className="font-sans text-xl font-extrabold text-[#0F172A]">
                        Client Inquiries ({filteredInquiries.length})
                      </h2>
                      <p className="text-xs text-slate-500">
                        Manage incoming project briefs and update workflow status.
                      </p>
                    </div>
                    <div className="w-48">
                      <StyledSelect
                        value={inquiryFilter}
                        onChange={(e) => {
                          setInquiryFilter(e.target.value);
                          setInquiryPage(1);
                        }}
                      >
                        <option value="ALL">All Statuses</option>
                        {INQUIRY_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </StyledSelect>
                    </div>
                  </div>

                  {filteredInquiries.length === 0 ? (
                    <div className="rounded-[12px] border border-dashed border-slate-200 bg-[#F8FAFC] p-12 text-center text-sm text-slate-500">
                      No inquiries found.
                    </div>
                  ) : (
                    <>
                      <div className="space-y-3">
                        {paginatedInquiries.map((inq) => (
                          <div
                            key={inq.id}
                            className="rounded-[12px] border border-slate-200 bg-[#FAFDFB] p-4 transition hover:border-[#118A36]/40 hover:bg-white"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-4">
                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="rounded bg-[#EBF7E3] px-2 py-0.5 text-[10px] font-extrabold text-[#118A36]">
                                    #PR-{1000 + inq.id}
                                  </span>
                                  <h3 className="font-sans text-sm font-extrabold text-[#0F172A]">
                                    {inq.name}
                                  </h3>
                                  {inq.company && (
                                    <span className="text-xs font-semibold text-slate-500">
                                      ({inq.company})
                                    </span>
                                  )}
                                </div>
                                <div className="text-xs text-slate-500">
                                  {inq.email}
                                  {inq.phone ? ` • ${inq.phone}` : ""} •{" "}
                                  <span className="font-bold text-[#1D2B4F]">
                                    {inq.serviceType}
                                  </span>{" "}
                                  •{" "}
                                  <span className="font-bold text-[#118A36]">
                                    {inq.budget}
                                  </span>
                                </div>
                                <p className="mt-1.5 line-clamp-2 rounded-[6px] border border-slate-100 bg-white px-3 py-2 text-xs leading-relaxed text-slate-700">
                                  {inq.message}
                                </p>
                              </div>

                              <div className="flex items-center gap-2">
                                <div className="w-40">
                                  <StyledSelect
                                    value={inq.status}
                                    onChange={(e) =>
                                      handleStatusChange(inq, e.target.value)
                                    }
                                    className="py-2 text-xs"
                                  >
                                    {INQUIRY_STATUSES.map((st) => (
                                      <option key={st} value={st}>
                                        {st}
                                      </option>
                                    ))}
                                  </StyledSelect>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteInquiry(inq)}
                                  className="inline-flex h-9 items-center gap-1 rounded-[8px] bg-rose-50 px-3 text-xs font-bold text-rose-600 transition hover:bg-rose-600 hover:text-white"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  Delete
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      <AdminPagination
                        page={safeInquiryPage}
                        totalPages={inquiryTotalPages}
                        total={filteredInquiries.length}
                        limit={inquiryLimit}
                        limitOptions={[3, 6, 12]}
                        itemLabel="inquiries"
                        onPageChange={(next) => setInquiryPage(next)}
                        onLimitChange={(nextLim) => {
                          setInquiryLimit(nextLim);
                          setInquiryPage(1);
                        }}
                      />
                    </>
                  )}
                </div>
              )}

              {/* ========================================================== */}
              {/* TAB 3: DESIGN GALLERY                                      */}
              {/* ========================================================== */}
              {tab === "portfolio" && (
                <div className="rounded-[18px] bg-white p-6 shadow-[0_14px_38px_rgba(15,23,42,0.07)] space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <h2 className="font-sans text-xl font-extrabold text-[#0F172A]">
                        Design Gallery ({projectsTotal.toLocaleString()})
                      </h2>
                      <p className="text-xs text-slate-500">
                        Upload, edit, and manage 10,000+ studio portfolio works.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (showAddProject) resetProjectForm();
                        else {
                          setEditingProjectId(null);
                          setShowAddProject(true);
                        }
                      }}
                      className="inline-flex items-center gap-2 rounded-[8px] bg-[#118A36] px-4 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#0B5D24]"
                    >
                      <Plus className="h-4 w-4" />
                      {showAddProject ? "Close Form" : "Add Design Work"}
                    </button>
                  </div>

                  <FormDrawer
                    open={showAddProject}
                    badge="MF-02 • DESIGN WORKS MASTER"
                    title={
                      editingProjectId !== null
                        ? "Edit Design Work"
                        : "Add New Design Work"
                    }
                    subtitle="Publish high-resolution portfolio works with deliverables and category tags."
                    onClose={resetProjectForm}
                  >
                    <form
                      onSubmit={handleSaveProjectSubmit}
                      className="space-y-4"
                    >
                      {newProject.coverImage && (
                        <div className="overflow-hidden rounded-[8px] border border-slate-200 bg-slate-100">
                          <img
                            src={newProject.coverImage}
                            alt="Design preview"
                            className="h-36 w-full object-cover"
                          />
                        </div>
                      )}

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                          <label className={labelClass}>Design Title *</label>
                          <input
                            required
                            placeholder="e.g. Nebula Acoustics Rebrand"
                            value={newProject.title}
                            onChange={(e) =>
                              setNewProject({ ...newProject, title: e.target.value })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Client Name *</label>
                          <input
                            required
                            placeholder="e.g. Nebula Labs"
                            value={newProject.client}
                            onChange={(e) =>
                              setNewProject({ ...newProject, client: e.target.value })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Year *</label>
                          <StyledSelect
                            value={newProject.year}
                            onChange={(e) =>
                              setNewProject({ ...newProject, year: e.target.value })
                            }
                          >
                            {YEAR_OPTIONS.map((yr) => (
                              <option key={yr} value={yr}>
                                {yr}
                              </option>
                            ))}
                          </StyledSelect>
                        </div>
                        <div>
                          <label className={labelClass}>Category *</label>
                          <StyledSelect
                            value={newProject.categoryId}
                            onChange={(e) =>
                              setNewProject({
                                ...newProject,
                                categoryId: Number(e.target.value),
                              })
                            }
                          >
                            {masterCategories.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.name}
                              </option>
                            ))}
                          </StyledSelect>
                        </div>
                        <div>
                          <label className={labelClass}>Visibility</label>
                          <StyledSelect
                            value={newProject.featured ? "FEATURED" : "STANDARD"}
                            onChange={(e) =>
                              setNewProject({
                                ...newProject,
                                featured: e.target.value === "FEATURED",
                              })
                            }
                          >
                            <option value="FEATURED">Featured on Homepage</option>
                            <option value="STANDARD">Standard Gallery</option>
                          </StyledSelect>
                        </div>
                        <div className="sm:col-span-2">
                          <label className={labelClass}>Short Tagline *</label>
                          <input
                            required
                            placeholder="e.g. Luxury foil packaging & logo suite"
                            value={newProject.tagline}
                            onChange={(e) =>
                              setNewProject({ ...newProject, tagline: e.target.value })
                            }
                            className={inputClass}
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className={labelClass}>
                          Design Image URL or Upload *
                        </label>
                        <div className="flex gap-2">
                          <input
                            required
                            placeholder="https://... or /uploads/..."
                            value={newProject.coverImage}
                            onChange={(e) =>
                              setNewProject({
                                ...newProject,
                                coverImage: e.target.value,
                              })
                            }
                            className={inputClass}
                          />
                          <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-[8px] border border-dashed border-[#118A36] bg-[#EBF7E3] px-3.5 py-2.5 text-xs font-extrabold text-[#118A36] transition hover:bg-[#118A36] hover:text-white">
                            <Upload className="h-4 w-4" />
                            Upload
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  uploadFile(
                                    file,
                                    (url) =>
                                      setNewProject((prev) => ({
                                        ...prev,
                                        coverImage: url,
                                      })),
                                    "Design Image",
                                    "image"
                                  );
                                }
                              }}
                              className="hidden"
                            />
                          </label>
                        </div>
                      </div>

                      <div>
                        <label className={labelClass}>Full Description *</label>
                        <textarea
                          required
                          rows={3}
                          placeholder="Describe the design concept and print craft..."
                          value={newProject.description}
                          onChange={(e) =>
                            setNewProject({
                              ...newProject,
                              description: e.target.value,
                            })
                          }
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>
                          Deliverables (Comma-Separated)
                        </label>
                        <input
                          placeholder="Logo Suite, Packaging Dielines, 3D Mockups"
                          value={newProject.deliverablesText}
                          onChange={(e) =>
                            setNewProject({
                              ...newProject,
                              deliverablesText: e.target.value,
                            })
                          }
                          className={inputClass}
                        />
                      </div>

                      <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                        <button
                          type="button"
                          onClick={resetProjectForm}
                          className="rounded-[6px] border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="rounded-[6px] bg-[#118A36] px-6 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-[#0B5D24]"
                        >
                          {editingProjectId !== null
                            ? "Update Design"
                            : "Save & Publish Design"}
                        </button>
                      </div>
                    </form>
                  </FormDrawer>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        loadProjectsPage(1, projectSearch, true);
                      }}
                      className="flex w-full max-w-md gap-2"
                    >
                      <input
                        type="text"
                        value={projectSearch}
                        onChange={(e) => setProjectSearch(e.target.value)}
                        placeholder="Search designs by title, client, or description..."
                        className={inputClass}
                      />
                      <button
                        type="submit"
                        className="rounded-[8px] bg-[#1D2B4F] px-4 py-2 text-xs font-bold text-white hover:bg-[#118A36]"
                      >
                        Search
                      </button>
                    </form>
                    <span className="text-xs font-bold text-slate-500">
                      Page {projectPage} of {projectTotalPages}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
                    {projects.map((p, idx) => (
                      <motion.div
                        key={p.id}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: (idx % 5) * 0.04 }}
                        whileHover={{ y: -4 }}
                        className="group flex flex-col justify-between overflow-hidden rounded-[10px] border border-slate-200 bg-white shadow-sm transition-shadow hover:border-[#118A36]/50 hover:shadow-md"
                      >
                        <div>
                          <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
                            <img
                              src={p.coverImage}
                              alt={p.title}
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                            <span className="absolute left-2.5 top-2.5 rounded-[5px] bg-white/95 px-2 py-0.5 text-[9.5px] font-extrabold text-[#118A36] shadow-sm">
                              {p.category?.name}
                            </span>
                          </div>
                          <div className="p-3.5">
                            <div className="text-[10.5px] font-semibold text-slate-400">
                              {p.client} • {p.year}
                            </div>
                            <h4 className="mt-0.5 truncate font-sans text-xs font-extrabold text-[#0F172A]">
                              {p.title}
                            </h4>
                            <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-500">
                              {p.description}
                            </p>
                          </div>
                        </div>
                        <div className="flex justify-end gap-1.5 border-t border-slate-100 px-3.5 py-2.5">
                          <button
                            type="button"
                            onClick={() => startEditProject(p)}
                            className="inline-flex items-center gap-1 rounded-[5px] bg-[#EBF7E3] px-2.5 py-1 text-[11px] font-bold text-[#118A36] transition hover:bg-[#118A36] hover:text-white"
                          >
                            <Pencil className="h-3 w-3" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProject(p)}
                            className="inline-flex items-center gap-1 rounded-[5px] bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-600 transition hover:bg-rose-600 hover:text-white"
                          >
                            <Trash2 className="h-3 w-3" />
                            Delete
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  <AdminPagination
                    page={projectPage}
                    totalPages={projectTotalPages}
                    total={projectsTotal}
                    limit={projectLimit}
                    itemLabel="design images"
                    onPageChange={(next) =>
                      loadProjectsPage(next, projectSearch, true)
                    }
                    onLimitChange={(nextLim) => {
                      setProjectLimit(nextLim);
                      loadProjectsPage(1, projectSearch, true, nextLim);
                    }}
                  />
                </div>
              )}

              {/* ========================================================== */}
              {/* TAB 4: STUDIO PACKAGES                                     */}
              {/* ========================================================== */}
              {tab === "services" && (
                <div className="rounded-[18px] bg-white p-6 shadow-[0_14px_38px_rgba(15,23,42,0.07)] space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <h2 className="font-sans text-xl font-extrabold text-[#0F172A]">
                        Studio Packages ({servicesTotal.toLocaleString()})
                      </h2>
                      <p className="text-xs text-slate-500">
                        Add, edit, and organize 1,000+ studio pricing packages.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (showAddService) resetServiceForm();
                        else {
                          setEditingServiceId(null);
                          setShowAddService(true);
                        }
                      }}
                      className="inline-flex items-center gap-2 rounded-[8px] bg-[#118A36] px-4 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#0B5D24]"
                    >
                      <Plus className="h-4 w-4" />
                      {showAddService ? "Close Form" : "Add Package"}
                    </button>
                  </div>

                  <FormDrawer
                    open={showAddService}
                    badge="MF-03 • STUDIO PACKAGES MASTER"
                    title={
                      editingServiceId !== null
                        ? "Edit Studio Package"
                        : "Add New Studio Package"
                    }
                    subtitle="Configure transparent pricing, turnaround, and deliverable features."
                    onClose={resetServiceForm}
                  >
                    <form
                      onSubmit={handleSaveServiceSubmit}
                      className="space-y-4"
                    >
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                          <label className={labelClass}>Package Title *</label>
                          <input
                            required
                            placeholder="e.g. Brand Identity Systems"
                            value={newService.title}
                            onChange={(e) =>
                              setNewService({ ...newService, title: e.target.value })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className={labelClass}>Subtitle *</label>
                          <input
                            required
                            placeholder="e.g. Unforgettable visual worlds"
                            value={newService.subtitle}
                            onChange={(e) =>
                              setNewService({
                                ...newService,
                                subtitle: e.target.value,
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Starting Price *</label>
                          <input
                            required
                            placeholder="e.g. $1,490"
                            value={newService.priceFrom}
                            onChange={(e) =>
                              setNewService({
                                ...newService,
                                priceFrom: e.target.value,
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Turnaround *</label>
                          <StyledSelect
                            value={newService.turnaround}
                            onChange={(e) =>
                              setNewService({
                                ...newService,
                                turnaround: e.target.value,
                              })
                            }
                          >
                            {TURNAROUND_OPTIONS.map((t) => (
                              <option key={t} value={t}>
                                {t}
                              </option>
                            ))}
                          </StyledSelect>
                        </div>
                        <div>
                          <label className={labelClass}>Discipline</label>
                          <StyledSelect
                            value={newService.iconName}
                            onChange={(e) =>
                              setNewService({
                                ...newService,
                                iconName: e.target.value,
                              })
                            }
                          >
                            <option value="Palette">Brand Identity &amp; Logos</option>
                            <option value="Layers">Print &amp; Packaging</option>
                            <option value="Sparkles">Motion &amp; 3D</option>
                            <option value="Rocket">Social &amp; Campaigns</option>
                          </StyledSelect>
                        </div>
                        <div>
                          <label className={labelClass}>Sort Order</label>
                          <input
                            type="number"
                            value={newService.sortOrder}
                            onChange={(e) =>
                              setNewService({
                                ...newService,
                                sortOrder: Number(e.target.value),
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                      </div>

                      <div>
                        <label className={labelClass}>Description *</label>
                        <textarea
                          required
                          rows={3}
                          placeholder="Brief package overview..."
                          value={newService.description}
                          onChange={(e) =>
                            setNewService({
                              ...newService,
                              description: e.target.value,
                            })
                          }
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>
                          Included Features (One per Line) *
                        </label>
                        <textarea
                          required
                          rows={4}
                          placeholder={"Primary Logo Suite\nCMYK Dielines\n3D Mockups"}
                          value={newService.featuresText}
                          onChange={(e) =>
                            setNewService({
                              ...newService,
                              featuresText: e.target.value,
                            })
                          }
                          className={inputClass}
                        />
                      </div>

                      <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                        <button
                          type="button"
                          onClick={resetServiceForm}
                          className="rounded-[6px] border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="rounded-[6px] bg-[#118A36] px-6 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-[#0B5D24]"
                        >
                          {editingServiceId !== null
                            ? "Update Package"
                            : "Save & Publish Package"}
                        </button>
                      </div>
                    </form>
                  </FormDrawer>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        loadServicesPage(1, serviceSearch, true);
                      }}
                      className="flex w-full max-w-md gap-2"
                    >
                      <input
                        type="text"
                        value={serviceSearch}
                        onChange={(e) => setServiceSearch(e.target.value)}
                        placeholder="Search packages by title, feature, or price..."
                        className={inputClass}
                      />
                      <button
                        type="submit"
                        className="rounded-[8px] bg-[#1D2B4F] px-4 py-2 text-xs font-bold text-white hover:bg-[#118A36]"
                      >
                        Search
                      </button>
                    </form>
                    <span className="text-xs font-bold text-slate-500">
                      Page {servicePage} of {serviceTotalPages}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {services.map((s, idx) => (
                      <motion.div
                        key={s.id}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: (idx % 4) * 0.04 }}
                        whileHover={{ y: -4 }}
                        className="flex flex-col justify-between rounded-[10px] border border-slate-200 border-t-[3px] border-t-[#1D2B4F] bg-white p-4 shadow-sm transition-shadow hover:border-[#118A36]/50 hover:shadow-md"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h4 className="truncate font-sans text-sm font-extrabold text-[#0F172A]">
                                {s.title}
                              </h4>
                              <p className="truncate text-[10px] font-bold uppercase tracking-wider text-[#118A36]">
                                {s.subtitle}
                              </p>
                            </div>
                            <div className="shrink-0 text-right">
                              <div className="text-base font-black text-[#0F172A]">
                                {s.priceFrom}
                              </div>
                              <div className="text-[10px] font-semibold text-slate-400">
                                {s.turnaround}
                              </div>
                            </div>
                          </div>
                          <p className="mt-2 line-clamp-2 text-[11px] leading-relaxed text-slate-500">
                            {s.description}
                          </p>
                          <ul className="mt-2.5 space-y-1 border-t border-slate-100 pt-2 text-[11px] text-slate-700">
                            {s.features.slice(0, 3).map((f) => (
                              <li key={f} className="truncate">
                                ▸ {f}
                              </li>
                            ))}
                            {s.features.length > 3 && (
                              <li className="text-[10px] font-bold text-[#118A36]">
                                +{s.features.length - 3} more features
                              </li>
                            )}
                          </ul>
                        </div>
                        <div className="mt-3.5 flex justify-end gap-1.5 border-t border-slate-100 pt-2.5">
                          <button
                            type="button"
                            onClick={() => startEditService(s)}
                            className="inline-flex items-center gap-1 rounded-[5px] bg-[#EBF7E3] px-2.5 py-1 text-[11px] font-bold text-[#118A36] transition hover:bg-[#118A36] hover:text-white"
                          >
                            <Pencil className="h-3 w-3" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteService(s)}
                            className="inline-flex items-center gap-1 rounded-[5px] bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-600 transition hover:bg-rose-600 hover:text-white"
                          >
                            <Trash2 className="h-3 w-3" />
                            Delete
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  <AdminPagination
                    page={servicePage}
                    totalPages={serviceTotalPages}
                    total={servicesTotal}
                    limit={serviceLimit}
                    limitOptions={[4, 8, 16, 40]}
                    itemLabel="studio packages"
                    onPageChange={(next) =>
                      loadServicesPage(next, serviceSearch, true)
                    }
                    onLimitChange={(nextLim) => {
                      setServiceLimit(nextLim);
                      loadServicesPage(1, serviceSearch, true, nextLim);
                    }}
                  />
                </div>
              )}

              {/* ========================================================== */}
              {/* TAB 5: VIDEO REELS                                         */}
              {/* ========================================================== */}
              {tab === "videos" && (
                <div className="rounded-[18px] bg-white p-6 shadow-[0_14px_38px_rgba(15,23,42,0.07)] space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <h2 className="font-sans text-xl font-extrabold text-[#0F172A]">
                        Video Reels ({videosTotal.toLocaleString()})
                      </h2>
                      <p className="text-xs text-slate-500">
                        Publish and manage 1,000+ motion &amp; 3D studio reels.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (showAddVideo) resetVideoForm();
                        else {
                          setEditingVideoId(null);
                          setShowAddVideo(true);
                        }
                      }}
                      className="inline-flex items-center gap-2 rounded-[8px] bg-[#118A36] px-4 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#0B5D24]"
                    >
                      <Plus className="h-4 w-4" />
                      {showAddVideo ? "Close Form" : "Add Video Reel"}
                    </button>
                  </div>

                  <FormDrawer
                    open={showAddVideo}
                    badge="MF-04 • VIDEO REELS MASTER"
                    title={
                      editingVideoId !== null
                        ? "Edit Video Reel"
                        : "Add New Video Reel"
                    }
                    subtitle="Upload poster thumbnail and link your MP4 motion reel."
                    onClose={resetVideoForm}
                  >
                    <form
                      onSubmit={handleSaveVideoSubmit}
                      className="space-y-4"
                    >
                      {newVideo.posterUrl && (
                        <div className="overflow-hidden rounded-[8px] border border-slate-200 bg-slate-900">
                          <img
                            src={newVideo.posterUrl}
                            alt="Video poster preview"
                            className="h-36 w-full object-cover"
                          />
                        </div>
                      )}

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                          <label className={labelClass}>Video Title *</label>
                          <input
                            required
                            placeholder="e.g. Printage 3D Brand Reel"
                            value={newVideo.title}
                            onChange={(e) =>
                              setNewVideo({ ...newVideo, title: e.target.value })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Video Category *</label>
                          <StyledSelect
                            value={newVideo.subtitle}
                            onChange={(e) =>
                              setNewVideo({ ...newVideo, subtitle: e.target.value })
                            }
                          >
                            {VIDEO_CATEGORY_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </StyledSelect>
                        </div>
                        <div>
                          <label className={labelClass}>Client Name *</label>
                          <input
                            required
                            placeholder="e.g. Printage Studio"
                            value={newVideo.client}
                            onChange={(e) =>
                              setNewVideo({ ...newVideo, client: e.target.value })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Duration *</label>
                          <StyledSelect
                            value={newVideo.duration}
                            onChange={(e) =>
                              setNewVideo({ ...newVideo, duration: e.target.value })
                            }
                          >
                            {VIDEO_DURATION_OPTIONS.map((dur) => (
                              <option key={dur} value={dur}>
                                {dur}
                              </option>
                            ))}
                          </StyledSelect>
                        </div>
                        <div>
                          <label className={labelClass}>Sort Order</label>
                          <input
                            type="number"
                            value={newVideo.sortOrder}
                            onChange={(e) =>
                              setNewVideo({
                                ...newVideo,
                                sortOrder: Number(e.target.value),
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className={labelClass}>
                          Poster Thumbnail URL or Upload *
                        </label>
                        <div className="flex gap-2">
                          <input
                            required
                            placeholder="https://... or /uploads/..."
                            value={newVideo.posterUrl}
                            onChange={(e) =>
                              setNewVideo({
                                ...newVideo,
                                posterUrl: e.target.value,
                              })
                            }
                            className={inputClass}
                          />
                          <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-[8px] border border-dashed border-[#118A36] bg-[#EBF7E3] px-3.5 py-2.5 text-xs font-extrabold text-[#118A36] transition hover:bg-[#118A36] hover:text-white">
                            <Upload className="h-4 w-4" />
                            Upload
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  uploadFile(
                                    file,
                                    (url) =>
                                      setNewVideo((prev) => ({
                                        ...prev,
                                        posterUrl: url,
                                      })),
                                    "Video Poster",
                                    "video"
                                  );
                                }
                              }}
                              className="hidden"
                            />
                          </label>
                        </div>
                      </div>

                      <div>
                        <label className={labelClass}>MP4 Video URL *</label>
                        <input
                          required
                          placeholder="https://.../reel.mp4"
                          value={newVideo.videoUrl}
                          onChange={(e) =>
                            setNewVideo({ ...newVideo, videoUrl: e.target.value })
                          }
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>Video Description *</label>
                        <textarea
                          required
                          rows={3}
                          placeholder="Describe the motion style and story..."
                          value={newVideo.description}
                          onChange={(e) =>
                            setNewVideo({
                              ...newVideo,
                              description: e.target.value,
                            })
                          }
                          className={inputClass}
                        />
                      </div>

                      <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                        <button
                          type="button"
                          onClick={resetVideoForm}
                          className="rounded-[6px] border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="rounded-[6px] bg-[#118A36] px-6 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-[#0B5D24]"
                        >
                          {editingVideoId !== null
                            ? "Update Video"
                            : "Save & Publish Video"}
                        </button>
                      </div>
                    </form>
                  </FormDrawer>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        loadVideosPage(1, videoSearch, true);
                      }}
                      className="flex w-full max-w-md gap-2"
                    >
                      <input
                        type="text"
                        value={videoSearch}
                        onChange={(e) => setVideoSearch(e.target.value)}
                        placeholder="Search videos by title, client, or style..."
                        className={inputClass}
                      />
                      <button
                        type="submit"
                        className="rounded-[8px] bg-[#1D2B4F] px-4 py-2 text-xs font-bold text-white hover:bg-[#118A36]"
                      >
                        Search
                      </button>
                    </form>
                    <span className="text-xs font-bold text-slate-500">
                      Page {videoPage} of {videoTotalPages}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
                    {videos.map((v, idx) => (
                      <motion.div
                        key={v.id}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: (idx % 5) * 0.04 }}
                        whileHover={{ y: -4 }}
                        className="group flex flex-col justify-between overflow-hidden rounded-[10px] border border-slate-200 bg-white shadow-sm transition-shadow hover:border-[#118A36]/50 hover:shadow-md"
                      >
                        <div>
                          <div className="relative aspect-[16/10] overflow-hidden bg-slate-900">
                            <img
                              src={v.posterUrl}
                              alt={v.title}
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                            <span className="absolute right-2.5 top-2.5 rounded-[5px] bg-black/70 px-2 py-0.5 text-[9.5px] font-bold text-white">
                              {v.duration}
                            </span>
                          </div>
                          <div className="p-3.5">
                            <div className="truncate text-[9.5px] font-extrabold uppercase tracking-wider text-[#118A36]">
                              {v.subtitle} • {v.client}
                            </div>
                            <h4 className="mt-0.5 truncate font-sans text-xs font-extrabold text-[#0F172A]">
                              {v.title}
                            </h4>
                            <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-500">
                              {v.description}
                            </p>
                          </div>
                        </div>
                        <div className="flex justify-end gap-1.5 border-t border-slate-100 px-3.5 py-2.5">
                          <button
                            type="button"
                            onClick={() => startEditVideo(v)}
                            className="inline-flex items-center gap-1 rounded-[5px] bg-[#EBF7E3] px-2.5 py-1 text-[11px] font-bold text-[#118A36] transition hover:bg-[#118A36] hover:text-white"
                          >
                            <Pencil className="h-3 w-3" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteVideo(v)}
                            className="inline-flex items-center gap-1 rounded-[5px] bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-600 transition hover:bg-rose-600 hover:text-white"
                          >
                            <Trash2 className="h-3 w-3" />
                            Delete
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  <AdminPagination
                    page={videoPage}
                    totalPages={videoTotalPages}
                    total={videosTotal}
                    limit={videoLimit}
                    itemLabel="video reels"
                    onPageChange={(next) =>
                      loadVideosPage(next, videoSearch, true)
                    }
                    onLimitChange={(nextLim) => {
                      setVideoLimit(nextLim);
                      loadVideosPage(1, videoSearch, true, nextLim);
                    }}
                  />
                </div>
              )}

              {/* ========================================================== */}
              {/* TAB 6: CLIENT REVIEWS                                      */}
              {/* ========================================================== */}
              {tab === "reviews" && (
                <div className="rounded-[18px] bg-white p-6 shadow-[0_14px_38px_rgba(15,23,42,0.07)] space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <h2 className="font-sans text-xl font-extrabold text-[#0F172A]">
                        Client Reviews ({filteredReviews.length})
                      </h2>
                      <p className="text-xs text-slate-500">
                        Approve visitor submissions, upload photos, edit, or delete.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-52">
                        <StyledSelect
                          value={reviewFilter}
                          onChange={(e) => {
                            setReviewFilter(
                              e.target.value as "ALL" | "PENDING" | "PUBLISHED"
                            );
                            setReviewPage(1);
                          }}
                          className="py-2 text-xs"
                        >
                          <option value="ALL">All Reviews ({reviews.length})</option>
                          <option value="PENDING">
                            Pending ({pendingReviewsCount})
                          </option>
                          <option value="PUBLISHED">
                            Published ({reviews.length - pendingReviewsCount})
                          </option>
                        </StyledSelect>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (showAddReview) resetReviewForm();
                          else {
                            setEditingReviewId(null);
                            setShowAddReview(true);
                          }
                        }}
                        className="inline-flex shrink-0 items-center gap-2 rounded-[8px] bg-[#118A36] px-4 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-[#0B5D24]"
                      >
                        <Plus className="h-4 w-4" />
                        {showAddReview ? "Close" : "Add Review"}
                      </button>
                    </div>
                  </div>

                  <FormDrawer
                    open={showAddReview}
                    badge="MF-05 • CLIENT REVIEWS MASTER"
                    title={
                      editingReviewId !== null
                        ? "Edit Client Review"
                        : "Add New Client Review"
                    }
                    subtitle="Upload client photo, choose star rating, and manage publish visibility."
                    onClose={resetReviewForm}
                  >
                    <form
                      onSubmit={handleSaveReviewSubmit}
                      className="space-y-4"
                    >
                      <div className="flex items-center gap-4 rounded-[10px] border border-dashed border-slate-200 bg-[#F8FAFC] p-3.5">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#1D2B4F] text-sm font-black text-white">
                          {newReview.avatarUrl ? (
                            <img
                              src={newReview.avatarUrl}
                              alt="Reviewer preview"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            (newReview.clientName
                              .split(" ")
                              .map((n) => n[0])
                              .join("")
                              .slice(0, 2)
                              .toUpperCase() || "CL")
                          )}
                        </div>
                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] border border-dashed border-[#118A36] bg-[#EBF7E3] px-3.5 py-2 text-xs font-extrabold text-[#118A36] transition hover:bg-[#118A36] hover:text-white">
                          <Upload className="h-3.5 w-3.5" />
                          Upload Client Photo
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                uploadFile(
                                  file,
                                  (url) =>
                                    setNewReview((prev) => ({
                                      ...prev,
                                      avatarUrl: url,
                                    })),
                                  "Reviewer Photo",
                                  "image"
                                );
                              }
                            }}
                            className="hidden"
                          />
                        </label>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                          <label className={labelClass}>Client Name *</label>
                          <input
                            required
                            placeholder="e.g. Maya Lin"
                            value={newReview.clientName}
                            onChange={(e) =>
                              setNewReview({
                                ...newReview,
                                clientName: e.target.value,
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Role *</label>
                          <input
                            required
                            placeholder="e.g. Founder"
                            value={newReview.role}
                            onChange={(e) =>
                              setNewReview({ ...newReview, role: e.target.value })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Company *</label>
                          <input
                            required
                            placeholder="e.g. Pulse Co."
                            value={newReview.company}
                            onChange={(e) =>
                              setNewReview({
                                ...newReview,
                                company: e.target.value,
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Star Rating *</label>
                          <StyledSelect
                            value={newReview.rating}
                            onChange={(e) =>
                              setNewReview({
                                ...newReview,
                                rating: Number(e.target.value),
                              })
                            }
                          >
                            <option value={5}>5 Stars (Excellent)</option>
                            <option value={4}>4 Stars (Great)</option>
                            <option value={3}>3 Stars (Good)</option>
                            <option value={2}>2 Stars (Fair)</option>
                            <option value={1}>1 Star</option>
                          </StyledSelect>
                        </div>
                        <div>
                          <label className={labelClass}>Publish Status *</label>
                          <StyledSelect
                            value={newReview.featured ? "PUBLISHED" : "PENDING"}
                            onChange={(e) =>
                              setNewReview({
                                ...newReview,
                                featured: e.target.value === "PUBLISHED",
                              })
                            }
                          >
                            <option value="PUBLISHED">Published Live</option>
                            <option value="PENDING">Pending Approval</option>
                          </StyledSelect>
                        </div>
                      </div>

                      <div>
                        <label className={labelClass}>Review Quote *</label>
                        <textarea
                          required
                          rows={4}
                          placeholder="Client testimonial message..."
                          value={newReview.quote}
                          onChange={(e) =>
                            setNewReview({ ...newReview, quote: e.target.value })
                          }
                          className={inputClass}
                        />
                      </div>

                      <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                        <button
                          type="button"
                          onClick={resetReviewForm}
                          className="rounded-[6px] border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="rounded-[6px] bg-[#118A36] px-6 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-[#0B5D24]"
                        >
                          {editingReviewId !== null
                            ? "Update Review"
                            : "Save Review"}
                        </button>
                      </div>
                    </form>
                  </FormDrawer>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {paginatedReviews.map((r, idx) => (
                      <motion.div
                        key={r.id}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: (idx % 3) * 0.04 }}
                        whileHover={{ y: -3 }}
                        className={cn(
                          "flex flex-col justify-between rounded-[10px] border p-4 shadow-sm transition-shadow hover:shadow-md",
                          r.featured
                            ? "border-slate-200 border-l-[3.5px] border-l-[#118A36] bg-white"
                            : "border-amber-200 border-l-[3.5px] border-l-amber-500 bg-amber-50/40"
                        )}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#1D2B4F] text-xs font-black text-white">
                                {r.avatarBg &&
                                (r.avatarBg.startsWith("/") ||
                                  r.avatarBg.startsWith("http")) ? (
                                  <img
                                    src={r.avatarBg}
                                    alt={r.clientName}
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  r.clientName
                                    .split(" ")
                                    .map((n) => n[0])
                                    .join("")
                                    .slice(0, 2)
                                    .toUpperCase()
                                )}
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <h4 className="font-sans text-sm font-extrabold text-[#0F172A]">
                                    {r.clientName}
                                  </h4>
                                  <span
                                    className={cn(
                                      "rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase",
                                      r.featured
                                        ? "bg-[#EBF7E3] text-[#118A36]"
                                        : "bg-amber-100 text-amber-700"
                                    )}
                                  >
                                    {r.featured ? "Published" : "Pending"}
                                  </span>
                                </div>
                                <p className="text-xs text-slate-500">
                                  {r.role}
                                  {r.company ? ` • ${r.company}` : ""}
                                </p>
                              </div>
                            </div>
                            <div className="flex gap-0.5">
                              {Array.from({ length: r.rating }).map((_, i) => (
                                <Star
                                  key={i}
                                  className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                                />
                              ))}
                            </div>
                          </div>
                          <p className="mt-3 text-xs leading-relaxed text-slate-700">
                            &ldquo;{r.quote}&rdquo;
                          </p>
                        </div>

                        <div className="mt-4 flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-3">
                          <button
                            type="button"
                            onClick={() => handleToggleReviewPublish(r)}
                            className={cn(
                              "inline-flex items-center gap-1 rounded-[6px] px-3 py-1.5 text-xs font-bold transition",
                              r.featured
                                ? "border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-200"
                                : "bg-[#118A36] text-white hover:bg-[#0B5D24]"
                            )}
                          >
                            {r.featured ? (
                              <>
                                <EyeOff className="h-3.5 w-3.5" />
                                Hide
                              </>
                            ) : (
                              <>
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Approve
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => startEditReview(r)}
                            className="inline-flex items-center gap-1 rounded-[6px] bg-[#EBF7E3] px-3 py-1.5 text-xs font-bold text-[#118A36] hover:bg-[#118A36] hover:text-white"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteReview(r)}
                            className="inline-flex items-center gap-1 rounded-[5px] bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-600 transition hover:bg-rose-600 hover:text-white"
                          >
                            <Trash2 className="h-3 w-3" />
                            Delete
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  <AdminPagination
                    page={safeReviewPage}
                    totalPages={reviewTotalPages}
                    total={filteredReviews.length}
                    limit={reviewLimit}
                    limitOptions={[3, 6, 12]}
                    itemLabel="client reviews"
                    onPageChange={(next) => setReviewPage(next)}
                    onLimitChange={(nextLim) => {
                      setReviewLimit(nextLim);
                      setReviewPage(1);
                    }}
                  />
                </div>
              )}

              {/* ========================================================== */}
              {/* TAB 7: ADS & DISCOUNTS                                     */}
              {/* ========================================================== */}
              {tab === "promotions" && (
                <div className="rounded-[18px] bg-white p-6 shadow-[0_14px_38px_rgba(15,23,42,0.07)] space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <h2 className="font-sans text-xl font-extrabold text-[#0F172A]">
                        Ads &amp; Discount Offers ({promotions.length})
                      </h2>
                      <p className="text-xs text-slate-500">
                        Manage the promotional offer popup on homepage reloads.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowAddPromo((p) => !p)}
                      className="inline-flex items-center gap-2 rounded-[8px] bg-[#118A36] px-4 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-[#0B5D24]"
                    >
                      <Plus className="h-4 w-4" />
                      {showAddPromo ? "Close Form" : "New Offer Banner"}
                    </button>
                  </div>

                  <FormDrawer
                    open={showAddPromo}
                    badge="MF-06 • PROMO OFFERS MASTER"
                    title="Create Promotional Offer"
                    subtitle="Configure the homepage discount popup banner and promo code."
                    onClose={() => setShowAddPromo(false)}
                  >
                    <form
                      onSubmit={handleCreatePromoSubmit}
                      className="space-y-4"
                    >
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                          <label className={labelClass}>Offer Title *</label>
                          <input
                            required
                            placeholder="e.g. Brand Launch Discount"
                            value={newPromo.title}
                            onChange={(e) =>
                              setNewPromo({ ...newPromo, title: e.target.value })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Badge Preset *</label>
                          <StyledSelect
                            value={newPromo.badge}
                            onChange={(e) =>
                              setNewPromo({ ...newPromo, badge: e.target.value })
                            }
                          >
                            {PROMO_BADGE_OPTIONS.map((b) => (
                              <option key={b} value={b}>
                                {b}
                              </option>
                            ))}
                          </StyledSelect>
                        </div>
                        <div>
                          <label className={labelClass}>Discount Text *</label>
                          <input
                            required
                            placeholder="e.g. 25% OFF"
                            value={newPromo.discountText}
                            onChange={(e) =>
                              setNewPromo({
                                ...newPromo,
                                discountText: e.target.value,
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Promo Code</label>
                          <input
                            placeholder="e.g. PRINTAGE25"
                            value={newPromo.promoCode}
                            onChange={(e) =>
                              setNewPromo({
                                ...newPromo,
                                promoCode: e.target.value,
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Button Label *</label>
                          <input
                            required
                            placeholder="e.g. Claim Offer Now"
                            value={newPromo.ctaLabel}
                            onChange={(e) =>
                              setNewPromo({
                                ...newPromo,
                                ctaLabel: e.target.value,
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className={labelClass}>Target Page *</label>
                          <StyledSelect
                            value={newPromo.ctaHref}
                            onChange={(e) =>
                              setNewPromo({
                                ...newPromo,
                                ctaHref: e.target.value,
                              })
                            }
                          >
                            {PROMO_CTA_TARGETS.map((t) => (
                              <option key={t.value} value={t.value}>
                                {t.label}
                              </option>
                            ))}
                          </StyledSelect>
                        </div>
                      </div>

                      <div>
                        <label className={labelClass}>Offer Description *</label>
                        <textarea
                          required
                          rows={3}
                          placeholder="Short offer details..."
                          value={newPromo.description}
                          onChange={(e) =>
                            setNewPromo({
                              ...newPromo,
                              description: e.target.value,
                            })
                          }
                          className={inputClass}
                        />
                      </div>

                      <label className="flex items-center gap-2 rounded-[8px] border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-xs font-bold text-slate-700">
                        <input
                          type="checkbox"
                          checked={newPromo.active}
                          onChange={(e) =>
                            setNewPromo({
                              ...newPromo,
                              active: e.target.checked,
                            })
                          }
                          className="h-4 w-4 accent-[#118A36]"
                        />
                        Activate immediately on homepage
                      </label>

                      <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                        <button
                          type="button"
                          onClick={() => setShowAddPromo(false)}
                          className="rounded-[6px] border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="rounded-[6px] bg-[#118A36] px-6 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-[#0B5D24]"
                        >
                          Save Offer
                        </button>
                      </div>
                    </form>
                  </FormDrawer>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {paginatedPromotions.map((promo, idx) => (
                      <motion.div
                        key={promo.id}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: (idx % 3) * 0.04 }}
                        whileHover={{ y: -3 }}
                        className={cn(
                          "flex flex-col justify-between rounded-[10px] border p-4 shadow-sm transition-shadow hover:shadow-md",
                          promo.active
                            ? "border-[#118A36]/40 border-l-[3.5px] border-l-[#118A36] bg-[#FAFDFB]"
                            : "border-slate-200 bg-white"
                        )}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="rounded bg-[#EBF7E3] px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-[#118A36]">
                              {promo.badge} • {promo.discountText}
                            </span>
                            <span
                              className={cn(
                                "rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase",
                                promo.active
                                  ? "bg-[#118A36] text-white"
                                  : "bg-slate-100 text-slate-500"
                              )}
                            >
                              {promo.active ? "Active Live" : "Paused"}
                            </span>
                          </div>
                          <h4 className="mt-2 font-sans text-base font-extrabold text-[#0F172A]">
                            {promo.title}
                          </h4>
                          <p className="mt-1 text-xs text-slate-600">
                            {promo.description}
                          </p>
                          {promo.promoCode && (
                            <div className="mt-2 inline-block rounded border border-dashed border-[#118A36]/40 bg-white px-2.5 py-0.5 text-[11px] font-extrabold text-[#118A36]">
                              CODE: {promo.promoCode}
                            </div>
                          )}
                        </div>
                        <div className="mt-4 flex justify-end gap-2 border-t border-slate-100 pt-3">
                          <button
                            type="button"
                            onClick={() => handleTogglePromo(promo)}
                            className={cn(
                              "inline-flex items-center gap-1 rounded-[6px] px-3 py-1.5 text-xs font-bold transition",
                              promo.active
                                ? "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                                : "bg-[#118A36] text-white hover:bg-[#0B5D24]"
                            )}
                          >
                            <Power className="h-3.5 w-3.5" />
                            {promo.active ? "Pause" : "Set Active"}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeletePromo(promo)}
                            className="inline-flex items-center gap-1 rounded-[5px] bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-600 transition hover:bg-rose-600 hover:text-white"
                          >
                            <Trash2 className="h-3 w-3" />
                            Delete
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  <AdminPagination
                    page={safePromoPage}
                    totalPages={promoTotalPages}
                    total={promotions.length}
                    limit={promoLimit}
                    limitOptions={[3, 6, 12]}
                    itemLabel="offers"
                    onPageChange={(next) => setPromoPage(next)}
                    onLimitChange={(nextLim) => {
                      setPromoLimit(nextLim);
                      setPromoPage(1);
                    }}
                  />
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* TOP-RIGHT ANIMATED CONFIRMATION MODAL (Save, Edit, Delete, Logout) */}
      <ConfirmModal
        open={confirmState.open}
        variant={confirmState.variant}
        title={confirmState.title}
        description={confirmState.description}
        confirmLabel={confirmState.confirmLabel}
        loading={actionLoading}
        onConfirm={executeConfirm}
        onCancel={closeConfirm}
      />

      {/* IMAGE & VIDEO UPLOAD PROGRESS LOADER MODAL */}
      <UploadLoadingModal
        open={uploadLoader.open}
        mediaType={uploadLoader.mediaType}
        fileName={uploadLoader.fileName}
        progress={uploadLoader.progress}
        label={uploadLoader.label}
      />

      {/* SYSTEM ADMIN PANEL EQUALIZER LOADER */}
      <SystemPanelLoader
        open={initialLoading || sectionLoading}
        label={
          initialLoading
            ? "Loading Printage Studio..."
            : "Syncing Studio Records..."
        }
      />
    </div>
  );
}
