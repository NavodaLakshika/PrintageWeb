"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  LogOut,
  FolderKanban,
  Inbox,
  Plus,
  Trash2,
  Database,
  Tag,
  Power,
  Pencil,
  Upload,
  Briefcase,
  Film,
  Star,
  CheckCircle2,
  EyeOff,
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
import { AuthScreen } from "@/components/auth/AuthScreen";
import { cn } from "@/lib/utils";

interface InquiryItem {
  id: number;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  serviceType: string;
  budget: string;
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

export function AdminClient({
  initialSession,
  categories,
  initialDbConnected,
}: AdminClientProps) {
  const [session, setSession] = useState<SessionPayload | null>(initialSession);
  const [dbConnected, setDbConnected] = useState(initialDbConnected);
  const [tab, setTab] = useState<
    "inquiries" | "portfolio" | "services" | "videos" | "reviews" | "promotions"
  >("inquiries");

  // CMS Data
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [projects, setProjects] = useState<ProjectDTO[]>([]);
  const [projectsTotal, setProjectsTotal] = useState<number>(0);
  const [projectPage, setProjectPage] = useState<number>(1);
  const [projectTotalPages, setProjectTotalPages] = useState<number>(1);
  const [projectSearch, setProjectSearch] = useState<string>("");
  const [editingProjectId, setEditingProjectId] = useState<number | null>(null);
  const [uploadingImg, setUploadingImg] = useState<boolean>(false);
  const [uploadingVideo, setUploadingVideo] = useState<boolean>(false);
  const [videoUploadProgress, setVideoUploadProgress] = useState<number>(0);
  const [services, setServices] = useState<ServiceDTO[]>([]);
  const [servicesTotal, setServicesTotal] = useState<number>(0);
  const [servicePage, setServicePage] = useState<number>(1);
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
  const [promotions, setPromotions] = useState<PromotionDTO[]>([]);
  const [reviews, setReviews] = useState<AdminTestimonialItem[]>([]);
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
  const [feedback, setFeedback] = useState<string | null>(null);

  // New promotion form
  const [showAddPromo, setShowAddPromo] = useState(false);
  const [newPromo, setNewPromo] = useState({
    title: "",
    badge: "LIMITED OFFER",
    discountText: "25% OFF",
    description: "",
    promoCode: "",
    imageUrl: "",
    ctaLabel: "Claim Offer Now",
    ctaHref: "#contact",
    active: true,
  });

  // New project form
  const [showAddProject, setShowAddProject] = useState(false);
  const [newProject, setNewProject] = useState({
    title: "",
    client: "",
    year: new Date().getFullYear().toString(),
    tagline: "",
    description: "",
    coverImage: "",
    deliverablesText: "",
    categoryId: categories[0]?.id ?? 1,
    featured: true,
  });

  const loadProjectsPage = useCallback(
    async (pageNum: number, searchVal: string) => {
      try {
        const params = new URLSearchParams({
          page: String(pageNum),
          limit: "12",
          search: searchVal.trim(),
        });
        const projRes = await fetch(`/api/projects?${params.toString()}`);
        if (projRes.ok) {
          const d = await projRes.json();
          setProjects(d.projects || []);
          setProjectsTotal(Number(d.total ?? 0));
          setProjectPage(Number(d.page ?? pageNum));
          setProjectTotalPages(Number(d.totalPages ?? 1));
        }
      } catch {
        // ignore
      }
    },
    []
  );

  const loadServicesPage = useCallback(
    async (pageNum: number, searchVal: string) => {
      try {
        const params = new URLSearchParams({
          page: String(pageNum),
          limit: "12",
          search: searchVal.trim(),
        });
        const srvRes = await fetch(`/api/services?${params.toString()}`);
        if (srvRes.ok) {
          const d = await srvRes.json();
          setServices(d.services || []);
          setServicesTotal(Number(d.total ?? 0));
          setServicePage(Number(d.page ?? pageNum));
          setServiceTotalPages(Number(d.totalPages ?? 1));
        }
      } catch {
        // ignore
      }
    },
    []
  );

  const loadVideosPage = useCallback(
    async (pageNum: number, searchVal: string) => {
      try {
        const params = new URLSearchParams({
          page: String(pageNum),
          limit: "12",
          search: searchVal.trim(),
        });
        const vidRes = await fetch(`/api/videos?${params.toString()}`);
        if (vidRes.ok) {
          const d = await vidRes.json();
          setVideos(d.videos || []);
          setVideosTotal(Number(d.total ?? 0));
          setVideoPage(Number(d.page ?? pageNum));
          setVideoTotalPages(Number(d.totalPages ?? 1));
        }
      } catch {
        // ignore
      }
    },
    []
  );

  const loadData = useCallback(async () => {
    try {
      const [inqRes, promoRes, revRes] = await Promise.all([
        fetch("/api/inquiries"),
        fetch("/api/promotions"),
        fetch("/api/testimonials?all=1"),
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
      await Promise.all([
        loadProjectsPage(projectPage, projectSearch),
        loadServicesPage(servicePage, serviceSearch),
        loadVideosPage(videoPage, videoSearch),
      ]);
    } catch {
      setDbConnected(false);
    }
  }, [
    loadProjectsPage,
    projectPage,
    projectSearch,
    loadServicesPage,
    servicePage,
    serviceSearch,
    loadVideosPage,
    videoPage,
    videoSearch,
  ]);

  useEffect(() => {
    if (session) {
      loadData();
    }
  }, [session, loadData]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setSession(null);
  };

  const handleStatusChange = async (id: number, status: string) => {
    const res = await fetch(`/api/inquiries/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setInquiries((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status } : item))
      );
    }
  };

  const handleDeleteInquiry = async (id: number) => {
    const res = await fetch(`/api/inquiries/${id}`, { method: "DELETE" });
    if (res.ok) {
      setInquiries((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const handleImageFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    setFeedback(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      setNewProject((prev) => ({ ...prev, coverImage: data.url }));
      setFeedback("Image uploaded cleanly!");
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setUploadingImg(false);
    }
  };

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
    setFeedback(null);
  };

  const resetProjectForm = () => {
    setEditingProjectId(null);
    setShowAddProject(false);
    setNewProject({
      title: "",
      client: "",
      year: new Date().getFullYear().toString(),
      tagline: "",
      description: "",
      coverImage: "",
      deliverablesText: "",
      categoryId: categories[0]?.id ?? 1,
      featured: true,
    });
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const deliverables = newProject.deliverablesText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      ...newProject,
      deliverables: deliverables.length > 0 ? deliverables : ["Brand Identity"],
    };

    const isEdit = editingProjectId !== null;
    const url = isEdit ? `/api/projects/${editingProjectId}` : "/api/projects";
    const method = isEdit ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error || "Could not save project.");
      return;
    }

    await loadProjectsPage(isEdit ? projectPage : 1, projectSearch);
    resetProjectForm();
    setFeedback(
      isEdit
        ? "Design image & description updated in MySQL!"
        : "New design image published to gallery!"
    );
  };

  const handleDeleteProject = async (id: number) => {
    const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
    if (res.ok) {
      await loadProjectsPage(projectPage, projectSearch);
      setFeedback("Design image deleted from MySQL.");
    } else {
      setFeedback("Could not delete project from MySQL.");
    }
  };

  const handleCreatePromo = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const res = await fetch("/api/promotions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newPromo),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error || "Could not create promotion.");
      return;
    }
    await loadData();
    setShowAddPromo(false);
    setNewPromo({
      title: "",
      badge: "LIMITED OFFER",
      discountText: "25% OFF",
      description: "",
      promoCode: "",
      imageUrl: "",
      ctaLabel: "Claim Offer Now",
      ctaHref: "#contact",
      active: true,
    });
    setFeedback("Ad / Discount popup saved and updated!");
  };

  const handleTogglePromo = async (promo: PromotionDTO) => {
    const res = await fetch(`/api/promotions/${promo.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !promo.active }),
    });
    if (res.ok) {
      await loadData();
      setFeedback(
        !promo.active
          ? `"${promo.title}" is now ACTIVE on homepage reloads.`
          : `"${promo.title}" has been paused.`
      );
    }
  };

  const handleDeletePromo = async (id: number) => {
    const res = await fetch(`/api/promotions/${id}`, { method: "DELETE" });
    if (res.ok) {
      setPromotions((prev) => prev.filter((p) => p.id !== id));
    }
  };

  // STUDIO SERVICES CRUD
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
    setFeedback(null);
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
      sortOrder: services.length + 1,
    });
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const features = newService.featuresText
      .split(/\r?\n|,/)
      .map((s) => s.trim())
      .filter(Boolean);

    const isEdit = editingServiceId !== null;
    const url = isEdit ? `/api/services/${editingServiceId}` : "/api/services";
    const method = isEdit ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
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
      setFeedback(data.error || "Could not save service package.");
      return;
    }

    await loadData();
    resetServiceForm();
    setFeedback(
      isEdit
        ? "Studio service package updated in MySQL!"
        : "New studio service package added to MySQL!"
    );
  };

  const handleDeleteService = async (id: number) => {
    const res = await fetch(`/api/services/${id}`, { method: "DELETE" });
    if (res.ok) {
      await loadServicesPage(servicePage, serviceSearch);
      setFeedback("Service package deleted.");
    } else {
      setFeedback("Could not delete service package.");
    }
  };

  // VIDEO REELS CRUD

  const handleVideoFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;
    if (file.size > 200 * 1024 * 1024) {
      setFeedback("Video must be smaller than 200MB.");
      input.value = "";
      return;
    }

    // Auto-detect duration (mm:ss) from the selected file
    try {
      const objectUrl = URL.createObjectURL(file);
      const probe = document.createElement("video");
      probe.preload = "metadata";
      probe.onloadedmetadata = () => {
        const secs = Math.round(probe.duration || 0);
        if (secs > 0 && Number.isFinite(secs)) {
          const mm = String(Math.floor(secs / 60)).padStart(2, "0");
          const ss = String(secs % 60).padStart(2, "0");
          setNewVideo((prev) => ({ ...prev, duration: `${mm}:${ss}` }));
        }
        URL.revokeObjectURL(objectUrl);
      };
      probe.onerror = () => URL.revokeObjectURL(objectUrl);
      probe.src = objectUrl;
    } catch {
      /* duration detection is optional */
    }

    setUploadingVideo(true);
    setVideoUploadProgress(0);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const url = await new Promise<string>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("POST", "/api/upload/video");
        xhr.upload.onprogress = (ev) => {
          if (ev.lengthComputable) {
            setVideoUploadProgress(Math.round((ev.loaded / ev.total) * 100));
          }
        };
        xhr.onload = () => {
          let data: { url?: string; error?: string } = {};
          try {
            data = JSON.parse(xhr.responseText);
          } catch {
            /* non-JSON response */
          }
          if (xhr.status >= 200 && xhr.status < 300 && data.url) resolve(data.url);
          else if (xhr.status === 413) reject(new Error("Video is too large for the server."));
          else reject(new Error(data.error || `Video upload failed (HTTP ${xhr.status}).`));
        };
        xhr.onerror = () => reject(new Error("Network error while uploading video."));
        xhr.send(fd);
      });
      setNewVideo((prev) => ({ ...prev, videoUrl: url }));
      setFeedback("Video file uploaded!");
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Video upload failed.");
    } finally {
      setUploadingVideo(false);
      input.value = "";
    }
  };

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
    setFeedback(null);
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
      sortOrder: videos.length + 1,
    });
  };

  const handleSaveVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const isEdit = editingVideoId !== null;
    const url = isEdit ? `/api/videos/${editingVideoId}` : "/api/videos";
    const method = isEdit ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newVideo),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error || "Could not save video reel.");
      return;
    }
    await loadData();
    resetVideoForm();
    setFeedback(
      isEdit ? "Video reel updated in MySQL!" : "New video reel published!"
    );
  };

  const handleDeleteVideo = async (id: number) => {
    const res = await fetch(`/api/videos/${id}`, { method: "DELETE" });
    if (res.ok) {
      await loadVideosPage(videoPage, videoSearch);
      setFeedback("Video reel deleted.");
    }
  };

  // CLIENT REVIEWS CRUD & MODERATION
  const handleReviewAvatarUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      setNewReview((prev) => ({ ...prev, avatarUrl: data.url }));
      setFeedback("Reviewer photo uploaded!");
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : "Reviewer photo upload failed."
      );
    } finally {
      setUploadingImg(false);
    }
  };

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
    setFeedback(null);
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

  const handleSaveReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const isEdit = editingReviewId !== null;
    const url = isEdit
      ? `/api/testimonials/${editingReviewId}`
      : "/api/testimonials";
    const method = isEdit ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newReview),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error || "Could not save review.");
      return;
    }
    await loadData();
    resetReviewForm();
    setFeedback(
      isEdit ? "Client review updated!" : "New client review published!"
    );
  };

  const handleToggleReviewPublish = async (r: AdminTestimonialItem) => {
    const res = await fetch(`/api/testimonials/${r.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ featured: !r.featured }),
    });
    if (res.ok) {
      setReviews((prev) =>
        prev.map((item) =>
          item.id === r.id ? { ...item, featured: !r.featured } : item
        )
      );
      setFeedback(
        !r.featured
          ? `Approved & published review by ${r.clientName}!`
          : `Hidden review by ${r.clientName} from public site.`
      );
    }
  };

  const handleDeleteReview = async (id: number) => {
    const res = await fetch(`/api/testimonials/${id}`, { method: "DELETE" });
    if (res.ok) {
      setReviews((prev) => prev.filter((item) => item.id !== id));
      setFeedback("Client review deleted.");
    }
  };

  // Unauthenticated View — Overlapping Split-Card Printage Auth Screen
  if (!session) {
    return <AuthScreen onSuccess={(user) => setSession(user)} />;
  }

  // Authenticated Admin Dashboard (Crisp Light Printage UI matching Login Page)
  return (
    <div className="min-h-screen bg-[#F1F5F2] text-slate-800">
      {/* Top Bar */}
      <header className="border-b border-[#118A36]/15 bg-white shadow-sm">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <BrandLogo size="sm" />
            <div>
              <div className="font-display text-lg font-extrabold text-slate-900">
                Studio CMS
              </div>
              <div className="text-xs text-slate-500">
                Signed in as {session.name} ({session.email})
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold border",
                dbConnected
                  ? "border-[#118A36]/25 bg-[#EBF7E3] text-[#118A36]"
                  : "border-rose-200 bg-rose-50 text-rose-600"
              )}
            >
              <Database className="h-3.5 w-3.5" />
              {dbConnected ? "MySQL Connected" : "MySQL Disconnected"}
            </span>
            <Link
              href="/"
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:border-[#118A36] hover:text-[#118A36]"
            >
              View Live Site
            </Link>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-100"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {/* Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex gap-2">
            <button
              onClick={() => setTab("inquiries")}
              className={cn(
                "inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-bold transition",
                tab === "inquiries"
                  ? "bg-[#118A36] text-white shadow-md"
                  : "border border-slate-200 bg-white text-slate-600 hover:text-[#118A36]"
              )}
            >
              <Inbox className="h-4 w-4" />
              Client Inquiries ({inquiries.length})
            </button>
            <button
              onClick={() => setTab("portfolio")}
              className={cn(
                "inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-bold transition",
                tab === "portfolio"
                  ? "bg-[#118A36] text-white shadow-md"
                  : "border border-slate-200 bg-white text-slate-600 hover:text-[#118A36]"
              )}
            >
              <FolderKanban className="h-4 w-4" />
              Design Gallery ({projectsTotal.toLocaleString()})
            </button>
            <button
              onClick={() => setTab("services")}
              className={cn(
                "inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-bold transition",
                tab === "services"
                  ? "bg-[#118A36] text-white shadow-md"
                  : "border border-slate-200 bg-white text-slate-600 hover:text-[#118A36]"
              )}
            >
              <Briefcase className="h-4 w-4" />
              Studio Services ({servicesTotal.toLocaleString()})
            </button>
            <button
              onClick={() => setTab("videos")}
              className={cn(
                "inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-bold transition",
                tab === "videos"
                  ? "bg-[#118A36] text-white shadow-md"
                  : "border border-slate-200 bg-white text-slate-600 hover:text-[#118A36]"
              )}
            >
              <Film className="h-4 w-4" />
              Video Reels ({videosTotal.toLocaleString()})
            </button>
            <button
              onClick={() => setTab("reviews")}
              className={cn(
                "inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-bold transition",
                tab === "reviews"
                  ? "bg-[#118A36] text-white shadow-md"
                  : "border border-slate-200 bg-white text-slate-600 hover:text-[#118A36]"
              )}
            >
              <Star className="h-4 w-4" />
              Reviews ({reviews.length})
              {reviews.filter((r) => !r.featured).length > 0 && (
                <span className="rounded-full bg-amber-500 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                  {reviews.filter((r) => !r.featured).length} new
                </span>
              )}
            </button>
            <button
              onClick={() => setTab("promotions")}
              className={cn(
                "inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-bold transition",
                tab === "promotions"
                  ? "bg-[#118A36] text-white shadow-md"
                  : "border border-slate-200 bg-white text-slate-600 hover:text-[#118A36]"
              )}
            >
              <Tag className="h-4 w-4" />
              Ads &amp; Discounts ({promotions.length})
            </button>
          </div>

          {tab === "portfolio" && (
            <button
              onClick={() => {
                if (showAddProject) {
                  resetProjectForm();
                } else {
                  setEditingProjectId(null);
                  setShowAddProject(true);
                }
              }}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#118A36] to-[#7AC143] px-5 py-2.5 text-sm font-bold text-white"
            >
              <Plus className="h-4 w-4" />
              {showAddProject ? "Close Form" : "Add Design Image"}
            </button>
          )}

          {tab === "services" && (
            <button
              onClick={() => {
                if (showAddService) {
                  resetServiceForm();
                } else {
                  setEditingServiceId(null);
                  setShowAddService(true);
                }
              }}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#118A36] to-[#7AC143] px-5 py-2.5 text-sm font-bold text-white"
            >
              <Plus className="h-4 w-4" />
              {showAddService ? "Close Form" : "Add Service Package"}
            </button>
          )}

          {tab === "videos" && (
            <button
              onClick={() => {
                if (showAddVideo) {
                  resetVideoForm();
                } else {
                  setEditingVideoId(null);
                  setShowAddVideo(true);
                }
              }}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#118A36] to-[#7AC143] px-5 py-2.5 text-sm font-bold text-white"
            >
              <Plus className="h-4 w-4" />
              {showAddVideo ? "Close Form" : "Add Video Reel"}
            </button>
          )}

          {tab === "reviews" && (
            <button
              onClick={() => {
                if (showAddReview) {
                  resetReviewForm();
                } else {
                  setEditingReviewId(null);
                  setShowAddReview(true);
                }
              }}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#118A36] to-[#7AC143] px-5 py-2.5 text-sm font-bold text-white"
            >
              <Plus className="h-4 w-4" />
              {showAddReview ? "Close Form" : "Add Client Review"}
            </button>
          )}

          {tab === "promotions" && (
            <button
              onClick={() => setShowAddPromo((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#118A36] to-[#7AC143] px-5 py-2.5 text-sm font-bold text-white"
            >
              <Plus className="h-4 w-4" />
              {showAddPromo ? "Close Form" : "Create Ad / Discount"}
            </button>
          )}
        </div>

        {feedback && (
          <div className="mt-5 rounded-xl border border-[#118A36]/25 bg-[#EBF7E3] px-4 py-3 text-sm font-medium text-[#0B5D24]">
            {feedback}
          </div>
        )}

        {/* INQUIRIES TAB */}
        {tab === "inquiries" && (
          <div className="mt-8 space-y-4">
            {inquiries.length === 0 ? (
              <div className="rounded-2xl bg-white p-12 text-center shadow-sm ring-1 ring-slate-200/80">
                <Inbox className="mx-auto h-10 w-10 text-slate-400" />
                <h3 className="mt-4 font-display text-xl font-bold text-slate-900">
                  No inquiries yet
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  Client quote requests submitted on the homepage will appear here in real
                  time.
                </p>
              </div>
            ) : (
              inquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="rounded-xl border border-slate-200 border-l-[4px] border-l-[#118A36] bg-white p-5 shadow-sm flex flex-col gap-4 md:flex-row md:items-center md:justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-lg font-bold text-slate-900">
                        {inq.name}
                      </span>
                      <span className="rounded-md bg-[#EBF7E3] px-2.5 py-0.5 text-xs font-bold text-[#118A36]">
                        {inq.serviceType}
                      </span>
                      <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700">
                        {inq.budget}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500">
                      {inq.email} {inq.company ? `• ${inq.company}` : ""}{" "}
                      {inq.phone ? `• ${inq.phone}` : ""}
                    </div>
                    <p className="pt-1 text-sm text-slate-700">{inq.message}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={inq.status}
                      onChange={(e) => handleStatusChange(inq.id, e.target.value)}
                      className="rounded-lg border border-slate-200 bg-[#F8FAF8] px-3 py-2 text-xs font-bold text-slate-800"
                    >
                      <option value="NEW">NEW</option>
                      <option value="IN_PROGRESS">IN PROGRESS</option>
                      <option value="COMPLETED">COMPLETED</option>
                      <option value="ARCHIVED">ARCHIVED</option>
                    </select>
                    <button
                      onClick={() => handleDeleteInquiry(inq.id)}
                      aria-label="Delete inquiry"
                      className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-2 text-rose-300 hover:bg-rose-500/20"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* PORTFOLIO TAB (Scalable for 10,000+ Images: Add, Upload, Edit/Update, Delete, Search & Paginate) */}
        {tab === "portfolio" && (
          <div className="mt-8 space-y-6">
            {/* Search Bar for Large Gallery */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  loadProjectsPage(1, projectSearch);
                }}
                className="flex w-full max-w-md items-center gap-2"
              >
                <input
                  type="text"
                  value={projectSearch}
                  onChange={(e) => setProjectSearch(e.target.value)}
                  placeholder="Search images by title, client, or description..."
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-800 focus:border-[#118A36] focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-[#118A36] px-4 py-2 text-xs font-bold text-white hover:bg-[#0D722B]"
                >
                  Search
                </button>
              </form>
              <div className="text-xs font-semibold text-slate-500">
                Showing page {projectPage} of {projectTotalPages} ({projectsTotal.toLocaleString()} total images)
              </div>
            </div>

            {showAddProject && (
              <form
                onSubmit={handleSaveProject}
                className="rounded-2xl bg-white p-6 shadow-md ring-1 ring-slate-200/80 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-xl font-bold text-slate-900">
                    {editingProjectId !== null
                      ? "Update Design Image & Description"
                      : "Add New Design Image"}
                  </h3>
                  {editingProjectId !== null && (
                    <button
                      type="button"
                      onClick={resetProjectForm}
                      className="text-xs font-bold text-slate-500 hover:text-slate-800"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <input
                    required
                    placeholder="Design Title"
                    value={newProject.title}
                    onChange={(e) =>
                      setNewProject({ ...newProject, title: e.target.value })
                    }
                    className="rounded-lg border border-slate-200 border-l-[3.5px] border-l-[#118A36] bg-white px-4 py-2.5 text-sm text-slate-800"
                  />
                  <input
                    required
                    placeholder="Client Name"
                    value={newProject.client}
                    onChange={(e) =>
                      setNewProject({ ...newProject, client: e.target.value })
                    }
                    className="rounded-lg border border-slate-200 border-l-[3.5px] border-l-[#118A36] bg-white px-4 py-2.5 text-sm text-slate-800"
                  />
                  <select
                    value={newProject.categoryId}
                    onChange={(e) =>
                      setNewProject({
                        ...newProject,
                        categoryId: Number(e.target.value),
                      })
                    }
                    className="rounded-lg border border-slate-200 border-l-[3.5px] border-l-[#118A36] bg-white px-4 py-2.5 text-sm text-slate-800"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <input
                    required
                    placeholder="Year (e.g. 2026)"
                    value={newProject.year}
                    onChange={(e) =>
                      setNewProject({ ...newProject, year: e.target.value })
                    }
                    className="rounded-lg border border-slate-200 border-l-[3.5px] border-l-[#118A36] bg-white px-4 py-2.5 text-sm text-slate-800"
                  />
                </div>

                {/* Image Upload OR Image URL */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-center">
                  <input
                    required
                    placeholder="Image URL (https://...) or Upload File ->"
                    value={newProject.coverImage}
                    onChange={(e) =>
                      setNewProject({ ...newProject, coverImage: e.target.value })
                    }
                    className="sm:col-span-8 rounded-lg border border-slate-200 border-l-[3.5px] border-l-[#118A36] bg-white px-4 py-2.5 text-sm text-slate-800"
                  />
                  <label className="sm:col-span-4 inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#118A36] bg-[#EBF7E3]/70 px-4 py-2.5 text-xs font-bold text-[#118A36] transition hover:bg-[#118A36] hover:text-white">
                    <Upload className="h-4 w-4" />
                    {uploadingImg ? "Uploading..." : "Upload Image"}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <input
                  required
                  placeholder="Short Tagline (shown below title)"
                  value={newProject.tagline}
                  onChange={(e) =>
                    setNewProject({ ...newProject, tagline: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 border-l-[3.5px] border-l-[#118A36] bg-white px-4 py-2.5 text-sm text-slate-800"
                />
                <textarea
                  required
                  rows={3}
                  placeholder="Image description (displayed when viewing this image in the gallery)..."
                  value={newProject.description}
                  onChange={(e) =>
                    setNewProject({ ...newProject, description: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 border-l-[3.5px] border-l-[#118A36] bg-white px-4 py-2.5 text-sm text-slate-800"
                />
                <input
                  placeholder="Deliverables (comma-separated, e.g. Logo, Packaging, 3D Mockups)"
                  value={newProject.deliverablesText}
                  onChange={(e) =>
                    setNewProject({
                      ...newProject,
                      deliverablesText: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 border-l-[3.5px] border-l-[#118A36] bg-white px-4 py-2.5 text-sm text-slate-800"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-[#118A36] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#0D722B]"
                >
                  {editingProjectId !== null ? "Update Design Image" : "Publish Design Image"}
                </button>
              </form>
            )}

            {projects.length === 0 ? (
              <div className="rounded-2xl bg-white p-12 text-center shadow-sm ring-1 ring-slate-200/80">
                <FolderKanban className="mx-auto h-10 w-10 text-slate-400" />
                <h3 className="mt-4 font-display text-xl font-bold text-slate-900">
                  No design images found
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  Click &ldquo;Add Design Image&rdquo; above to upload or add your first design to MySQL.
                </p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {projects.map((p) => (
                    <div
                      key={p.id}
                      className="overflow-hidden rounded-xl border border-slate-200 border-b-[3.5px] border-b-[#118A36] bg-white shadow-sm"
                    >
                      <img
                        src={p.coverImage}
                        alt={p.title}
                        loading="lazy"
                        className="aspect-[16/10] w-full object-cover"
                      />
                      <div className="p-4">
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
                          <span>{p.category?.name}</span>
                          <span>{p.year}</span>
                        </div>
                        <h4 className="mt-1 font-display text-lg font-bold text-slate-900">
                          {p.title}
                        </h4>
                        <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                          {p.description}
                        </p>
                        <div className="mt-4 flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => startEditProject(p)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#118A36]/25 bg-[#EBF7E3] px-3 py-1.5 text-xs font-bold text-[#118A36] hover:bg-[#118A36] hover:text-white"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProject(p.id)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Server-Side Pagination Controls (Handles 10,000+ Images Effortlessly) */}
                {projectTotalPages > 1 && (
                  <div className="flex items-center justify-center gap-3 pt-4">
                    <button
                      type="button"
                      disabled={projectPage <= 1}
                      onClick={() => loadProjectsPage(projectPage - 1, projectSearch)}
                      className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:border-[#118A36] disabled:opacity-40"
                    >
                      Previous
                    </button>
                    <span className="text-xs font-bold text-slate-600">
                      Page {projectPage} of {projectTotalPages}
                    </span>
                    <button
                      type="button"
                      disabled={projectPage >= projectTotalPages}
                      onClick={() => loadProjectsPage(projectPage + 1, projectSearch)}
                      className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:border-[#118A36] disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* STUDIO SERVICES TAB (Scalable for 1,000+ Packages: Add, Edit, Delete, Search & Paginate) */}
        {tab === "services" && (
          <div className="mt-8 space-y-6">
            {/* Search & Pagination Status Bar */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  loadServicesPage(1, serviceSearch);
                }}
                className="flex w-full max-w-md items-center gap-2"
              >
                <input
                  type="text"
                  value={serviceSearch}
                  onChange={(e) => setServiceSearch(e.target.value)}
                  placeholder="Search packages by title, feature, or price..."
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-800 focus:border-[#118A36] focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-[#118A36] px-4 py-2 text-xs font-bold text-white hover:bg-[#0D722B]"
                >
                  Search
                </button>
              </form>
              <div className="text-xs font-semibold text-slate-500">
                Showing page {servicePage} of {serviceTotalPages} (
                {servicesTotal.toLocaleString()} total packages)
              </div>
            </div>

            {showAddService && (
              <form
                onSubmit={handleSaveService}
                className="rounded-2xl bg-white p-6 shadow-md ring-1 ring-slate-200/80 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-xl font-bold text-slate-900">
                    {editingServiceId !== null
                      ? "Update Studio Service Package"
                      : "Add New Studio Service Package"}
                  </h3>
                  {editingServiceId !== null && (
                    <button
                      type="button"
                      onClick={resetServiceForm}
                      className="text-xs font-bold text-slate-500 hover:text-slate-800"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <input
                    required
                    placeholder="Package Title (e.g. Brand Identity Systems)"
                    value={newService.title}
                    onChange={(e) =>
                      setNewService({ ...newService, title: e.target.value })
                    }
                    className="rounded-lg border border-slate-200 border-l-[3.5px] border-l-[#118A36] bg-white px-4 py-2.5 text-sm text-slate-800"
                  />
                  <input
                    required
                    placeholder="Subtitle (e.g. Unforgettable visual worlds)"
                    value={newService.subtitle}
                    onChange={(e) =>
                      setNewService({ ...newService, subtitle: e.target.value })
                    }
                    className="rounded-lg border border-slate-200 border-l-[3.5px] border-l-[#118A36] bg-white px-4 py-2.5 text-sm text-slate-800"
                  />
                  <input
                    required
                    placeholder="Starting Price (e.g. $1,490)"
                    value={newService.priceFrom}
                    onChange={(e) =>
                      setNewService({ ...newService, priceFrom: e.target.value })
                    }
                    className="rounded-lg border border-slate-200 border-l-[3.5px] border-l-[#118A36] bg-white px-4 py-2.5 text-sm text-slate-800"
                  />
                  <input
                    required
                    placeholder="Turnaround (e.g. 2–3 Weeks)"
                    value={newService.turnaround}
                    onChange={(e) =>
                      setNewService({ ...newService, turnaround: e.target.value })
                    }
                    className="rounded-lg border border-slate-200 border-l-[3.5px] border-l-[#118A36] bg-white px-4 py-2.5 text-sm text-slate-800"
                  />
                  <select
                    value={newService.iconName}
                    onChange={(e) =>
                      setNewService({ ...newService, iconName: e.target.value })
                    }
                    className="rounded-lg border border-slate-200 border-l-[3.5px] border-l-[#118A36] bg-white px-4 py-2.5 text-sm text-slate-800"
                  >
                    <option value="Palette">Palette Icon (Branding)</option>
                    <option value="Layers">Layers Icon (Print &amp; Packaging)</option>
                    <option value="Sparkles">Sparkles Icon (Motion &amp; 3D)</option>
                    <option value="Rocket">Rocket Icon (Social &amp; Campaigns)</option>
                  </select>
                  <input
                    type="number"
                    placeholder="Sort Order (e.g. 1)"
                    value={newService.sortOrder}
                    onChange={(e) =>
                      setNewService({
                        ...newService,
                        sortOrder: Number(e.target.value),
                      })
                    }
                    className="rounded-lg border border-slate-200 border-l-[3.5px] border-l-[#118A36] bg-white px-4 py-2.5 text-sm text-slate-800"
                  />
                </div>

                <textarea
                  required
                  rows={2}
                  placeholder="Package description..."
                  value={newService.description}
                  onChange={(e) =>
                    setNewService({ ...newService, description: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 border-l-[3.5px] border-l-[#118A36] bg-white px-4 py-2.5 text-sm text-slate-800"
                />

                <textarea
                  required
                  rows={4}
                  placeholder="Included Features (one per line, e.g. Primary & Responsive Logo Suite)"
                  value={newService.featuresText}
                  onChange={(e) =>
                    setNewService({ ...newService, featuresText: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 border-l-[3.5px] border-l-[#118A36] bg-white px-4 py-2.5 text-sm text-slate-800"
                />

                <button
                  type="submit"
                  className="rounded-lg bg-[#118A36] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#0D722B]"
                >
                  {editingServiceId !== null
                    ? "Update Service Package"
                    : "Publish Service Package"}
                </button>
              </form>
            )}

            {services.length === 0 ? (
              <div className="rounded-2xl bg-white p-12 text-center shadow-sm ring-1 ring-slate-200/80">
                <Briefcase className="mx-auto h-10 w-10 text-slate-400" />
                <h3 className="mt-4 font-display text-xl font-bold text-slate-900">
                  No studio services yet
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  Click &ldquo;Add Service Package&rdquo; above to publish your first capability.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {services.map((s) => (
                  <div
                    key={s.id}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 border-l-[4px] border-l-[#118A36] bg-white p-5 shadow-sm"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h4 className="font-display text-lg font-bold text-slate-900">
                            {s.title}
                          </h4>
                          <p className="text-xs font-bold uppercase tracking-wider text-[#118A36]">
                            {s.subtitle}
                          </p>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-extrabold text-slate-900">
                            {s.priceFrom}
                          </div>
                          <div className="text-[11px] font-semibold text-slate-400">
                            {s.turnaround}
                          </div>
                        </div>
                      </div>
                      <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                        {s.description}
                      </p>
                      <ul className="mt-3 space-y-1 border-t border-slate-100 pt-3 text-xs text-slate-700">
                        {s.features.map((f) => (
                          <li key={f}>• {f}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                      <button
                        type="button"
                        onClick={() => startEditService(s)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#118A36]/25 bg-[#EBF7E3] px-3 py-1.5 text-xs font-bold text-[#118A36] hover:bg-[#118A36] hover:text-white"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteService(s.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {serviceTotalPages > 1 && (
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  disabled={servicePage <= 1}
                  onClick={() => loadServicesPage(servicePage - 1, serviceSearch)}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:border-[#118A36] hover:text-[#118A36] disabled:opacity-40"
                >
                  Previous Page
                </button>
                <span className="text-xs font-bold text-slate-600">
                  Page {servicePage} of {serviceTotalPages}
                </span>
                <button
                  type="button"
                  disabled={servicePage >= serviceTotalPages}
                  onClick={() => loadServicesPage(servicePage + 1, serviceSearch)}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:border-[#118A36] hover:text-[#118A36] disabled:opacity-40"
                >
                  Next Page
                </button>
              </div>
            )}
          </div>
        )}

        {/* VIDEO REELS TAB (Scalable for 1,000+ Videos: Add, Edit, Delete, Search & Paginate) */}
        {tab === "videos" && (
          <div className="mt-8 space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  loadVideosPage(1, videoSearch);
                }}
                className="flex w-full max-w-md items-center gap-2"
              >
                <input
                  type="text"
                  value={videoSearch}
                  onChange={(e) => setVideoSearch(e.target.value)}
                  placeholder="Search videos by title, client, or description..."
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-800 focus:border-[#118A36] focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-[#118A36] px-4 py-2 text-xs font-bold text-white hover:bg-[#0D722B]"
                >
                  Search
                </button>
              </form>
              <div className="text-xs font-semibold text-slate-500">
                Showing page {videoPage} of {videoTotalPages} (
                {videosTotal.toLocaleString()} total videos)
              </div>
            </div>

            {showAddVideo && (
              <form
                onSubmit={handleSaveVideo}
                className="rounded-2xl bg-white p-6 shadow-md ring-1 ring-slate-200/80 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-xl font-bold text-slate-900">
                    {editingVideoId !== null ? "Update Video Reel" : "Add New Video Reel"}
                  </h3>
                  {editingVideoId !== null && (
                    <button
                      type="button"
                      onClick={resetVideoForm}
                      className="text-xs font-bold text-slate-500 hover:text-slate-800"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <input
                    required
                    placeholder="Video Title (e.g. Printage 3D Brand Reel)"
                    value={newVideo.title}
                    onChange={(e) => setNewVideo({ ...newVideo, title: e.target.value })}
                    className="rounded-lg border border-slate-200 border-l-[3.5px] border-l-[#118A36] bg-white px-4 py-2.5 text-sm text-slate-800"
                  />
                  <input
                    required
                    placeholder="Subtitle (e.g. MOTION & PACKAGING)"
                    value={newVideo.subtitle}
                    onChange={(e) => setNewVideo({ ...newVideo, subtitle: e.target.value })}
                    className="rounded-lg border border-slate-200 border-l-[3.5px] border-l-[#118A36] bg-white px-4 py-2.5 text-sm text-slate-800"
                  />
                  <input
                    required
                    placeholder="Client Name"
                    value={newVideo.client}
                    onChange={(e) => setNewVideo({ ...newVideo, client: e.target.value })}
                    className="rounded-lg border border-slate-200 border-l-[3.5px] border-l-[#118A36] bg-white px-4 py-2.5 text-sm text-slate-800"
                  />
                  <input
                    required
                    placeholder="Duration (e.g. 01:45)"
                    value={newVideo.duration}
                    onChange={(e) => setNewVideo({ ...newVideo, duration: e.target.value })}
                    className="rounded-lg border border-slate-200 border-l-[3.5px] border-l-[#118A36] bg-white px-4 py-2.5 text-sm text-slate-800"
                  />
                </div>

                {/* Video Upload OR URL */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-center">
                  <input
                    required
                    placeholder="MP4 Video URL (https://.../video.mp4) or Upload ->"
                    value={newVideo.videoUrl}
                    onChange={(e) => setNewVideo({ ...newVideo, videoUrl: e.target.value })}
                    className="sm:col-span-8 rounded-lg border border-slate-200 border-l-[3.5px] border-l-[#118A36] bg-white px-4 py-2.5 text-sm text-slate-800"
                  />
                  <label
                    className={`sm:col-span-4 inline-flex items-center justify-center gap-2 rounded-lg border border-dashed border-[#118A36] bg-[#EBF7E3]/70 px-4 py-2.5 text-xs font-bold text-[#118A36] transition ${
                      uploadingVideo ? "cursor-wait opacity-70" : "cursor-pointer hover:bg-[#118A36] hover:text-white"
                    }`}
                  >
                    <Upload className="h-4 w-4" />
                    {uploadingVideo ? `Uploading... ${videoUploadProgress}%` : "Upload Video"}
                    <input
                      type="file"
                      accept="video/mp4,video/webm,video/ogg,video/quicktime,video/x-m4v,.mp4,.webm,.ogv,.mov,.m4v"
                      onChange={handleVideoFileUpload}
                      disabled={uploadingVideo}
                      className="hidden"
                    />
                  </label>
                  {uploadingVideo && (
                    <div className="sm:col-span-12 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full bg-[#118A36] transition-all"
                        style={{ width: `${videoUploadProgress}%` }}
                      />
                    </div>
                  )}
                  {newVideo.videoUrl && !uploadingVideo && (
                    <video
                      src={newVideo.videoUrl}
                      controls
                      preload="metadata"
                      className="sm:col-span-12 max-h-56 w-full rounded-lg bg-black"
                    />
                  )}
                </div>

                <textarea
                  required
                  rows={3}
                  placeholder="Video description..."
                  value={newVideo.description}
                  onChange={(e) =>
                    setNewVideo({ ...newVideo, description: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 border-l-[3.5px] border-l-[#118A36] bg-white px-4 py-2.5 text-sm text-slate-800"
                />

                <button
                  type="submit"
                  className="rounded-lg bg-[#118A36] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#0D722B]"
                >
                  {editingVideoId !== null ? "Update Video Reel" : "Publish Video Reel"}
                </button>
              </form>
            )}

            {videos.length === 0 ? (
              <div className="rounded-2xl bg-white p-12 text-center shadow-sm ring-1 ring-slate-200/80">
                <Film className="mx-auto h-10 w-10 text-slate-400" />
                <h3 className="mt-4 font-display text-xl font-bold text-slate-900">
                  No video reels yet
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  Click &ldquo;Add Video Reel&rdquo; above to publish your first motion reel.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {videos.map((v) => (
                  <div
                    key={v.id}
                    className="overflow-hidden rounded-xl border border-slate-200 border-b-[3.5px] border-b-[#118A36] bg-white shadow-sm"
                  >
                    <div className="relative aspect-[16/10] bg-slate-900">
                      {v.posterUrl ? (
                        <img
                          src={v.posterUrl}
                          alt={v.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <video
                          src={`${v.videoUrl}#t=0.5`}
                          muted
                          playsInline
                          preload="metadata"
                          aria-label={v.title}
                          className="h-full w-full object-cover"
                        />
                      )}
                      <span className="absolute bottom-2 right-2 rounded bg-black/70 px-2 py-0.5 text-[10px] font-bold text-white">
                        {v.duration}
                      </span>
                    </div>
                    <div className="p-4">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[#118A36]">
                        {v.subtitle} • {v.client}
                      </div>
                      <h4 className="mt-1 font-display text-lg font-bold text-slate-900">
                        {v.title}
                      </h4>
                      <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                        {v.description}
                      </p>
                      <div className="mt-4 flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => startEditVideo(v)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#118A36]/25 bg-[#EBF7E3] px-3 py-1.5 text-xs font-bold text-[#118A36] hover:bg-[#118A36] hover:text-white"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteVideo(v.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {videoTotalPages > 1 && (
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  disabled={videoPage <= 1}
                  onClick={() => loadVideosPage(videoPage - 1, videoSearch)}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:border-[#118A36] hover:text-[#118A36] disabled:opacity-40"
                >
                  Previous Page
                </button>
                <span className="text-xs font-bold text-slate-600">
                  Page {videoPage} of {videoTotalPages}
                </span>
                <button
                  type="button"
                  disabled={videoPage >= videoTotalPages}
                  onClick={() => loadVideosPage(videoPage + 1, videoSearch)}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:border-[#118A36] hover:text-[#118A36] disabled:opacity-40"
                >
                  Next Page
                </button>
              </div>
            )}
          </div>
        )}

        {/* ADS & DISCOUNTS TAB */}
        {tab === "promotions" && (
          <div className="mt-8 space-y-6">
            {showAddPromo && (
              <form
                onSubmit={handleCreatePromo}
                className="rounded-2xl bg-white p-6 shadow-md ring-1 ring-slate-200/80 space-y-4"
              >
                <h3 className="font-display text-xl font-bold text-slate-900">
                  Create Homepage Offer / Discount Popup
                </h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <input
                    required
                    placeholder="Offer Title (e.g. New Brand Launch Special)"
                    value={newPromo.title}
                    onChange={(e) =>
                      setNewPromo({ ...newPromo, title: e.target.value })
                    }
                    className="rounded-lg border border-slate-200 border-l-[3.5px] border-l-[#118A36] bg-white px-4 py-2.5 text-sm text-slate-800"
                  />
                  <input
                    required
                    placeholder="Big Discount Text (e.g. 25% OFF)"
                    value={newPromo.discountText}
                    onChange={(e) =>
                      setNewPromo({ ...newPromo, discountText: e.target.value })
                    }
                    className="rounded-lg border border-slate-200 border-l-[3.5px] border-l-[#118A36] bg-white px-4 py-2.5 text-sm text-slate-800"
                  />
                  <input
                    placeholder="Badge Label (e.g. LIMITED OFFER)"
                    value={newPromo.badge}
                    onChange={(e) =>
                      setNewPromo({ ...newPromo, badge: e.target.value })
                    }
                    className="rounded-lg border border-slate-200 border-l-[3.5px] border-l-[#118A36] bg-white px-4 py-2.5 text-sm text-slate-800"
                  />
                  <input
                    placeholder="Promo Code (optional, e.g. PRINTAGE25)"
                    value={newPromo.promoCode}
                    onChange={(e) =>
                      setNewPromo({ ...newPromo, promoCode: e.target.value })
                    }
                    className="rounded-lg border border-slate-200 border-l-[3.5px] border-l-[#118A36] bg-white px-4 py-2.5 text-sm text-slate-800"
                  />
                  <input
                    type="url"
                    placeholder="Ad Banner Image URL (optional)"
                    value={newPromo.imageUrl}
                    onChange={(e) =>
                      setNewPromo({ ...newPromo, imageUrl: e.target.value })
                    }
                    className="rounded-lg border border-slate-200 border-l-[3.5px] border-l-[#118A36] bg-white px-4 py-2.5 text-sm text-slate-800"
                  />
                  <input
                    placeholder="CTA Button Text (e.g. Claim Offer Now)"
                    value={newPromo.ctaLabel}
                    onChange={(e) =>
                      setNewPromo({ ...newPromo, ctaLabel: e.target.value })
                    }
                    className="rounded-lg border border-slate-200 border-l-[3.5px] border-l-[#118A36] bg-white px-4 py-2.5 text-sm text-slate-800"
                  />
                </div>
                <textarea
                  required
                  rows={3}
                  placeholder="Describe the offer or discount details..."
                  value={newPromo.description}
                  onChange={(e) =>
                    setNewPromo({ ...newPromo, description: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 border-l-[3.5px] border-l-[#118A36] bg-white px-4 py-2.5 text-sm text-slate-800"
                />
                <div className="flex items-center justify-between pt-1">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-slate-700">
                    <input
                      type="checkbox"
                      checked={newPromo.active}
                      onChange={(e) =>
                        setNewPromo({ ...newPromo, active: e.target.checked })
                      }
                      className="h-4 w-4 accent-[#118A36]"
                    />
                    Activate immediately (pops up on homepage reload)
                  </label>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#118A36] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#0D722B]"
                  >
                    Save Offer Popup
                  </button>
                </div>
              </form>
            )}

            {promotions.length === 0 ? (
              <div className="rounded-2xl bg-white p-12 text-center shadow-sm ring-1 ring-slate-200/80">
                <Tag className="mx-auto h-10 w-10 text-slate-400" />
                <h3 className="mt-4 font-display text-xl font-bold text-slate-900">
                  No ads or discount popups yet
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  Click &ldquo;Create Ad / Discount&rdquo; above to launch a homepage reload offer modal.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {promotions.map((promo) => (
                  <div
                    key={promo.id}
                    className={cn(
                      "rounded-xl border bg-white p-5 shadow-sm flex flex-col gap-4 md:flex-row md:items-center md:justify-between",
                      promo.active
                        ? "border-[#118A36]/40 border-l-[4px] border-l-[#118A36]"
                        : "border-slate-200 border-l-[4px] border-l-slate-300 opacity-80"
                    )}
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-[#118A36] px-2.5 py-0.5 text-xs font-extrabold text-white">
                          {promo.discountText}
                        </span>
                        <span className="font-display text-lg font-bold text-slate-900">
                          {promo.title}
                        </span>
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-0.5 text-[11px] font-bold",
                            promo.active
                              ? "bg-[#EBF7E3] text-[#118A36]"
                              : "bg-slate-100 text-slate-500"
                          )}
                        >
                          {promo.active ? "ACTIVE POPUP" : "PAUSED"}
                        </span>
                        {promo.promoCode && (
                          <span className="rounded-md border border-dashed border-[#118A36] bg-[#F8FAF8] px-2 py-0.5 font-mono text-xs font-bold text-[#118A36]">
                            {promo.promoCode}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-slate-600">{promo.description}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleTogglePromo(promo)}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition",
                          promo.active
                            ? "border border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100"
                            : "bg-[#118A36] text-white hover:bg-[#0D722B]"
                        )}
                      >
                        <Power className="h-3.5 w-3.5" />
                        {promo.active ? "Pause" : "Set Active"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePromo(promo.id)}
                        aria-label="Delete promotion"
                        className="rounded-lg border border-rose-200 bg-rose-50 p-2 text-rose-600 hover:bg-rose-100"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* CLIENT REVIEWS TAB (Approve / Hide User Submissions, Add, Edit & Delete) */}
        {tab === "reviews" && (
          <div className="mt-8 space-y-6">
            {showAddReview && (
              <form
                onSubmit={handleSaveReview}
                className="rounded-2xl bg-white p-6 shadow-md ring-1 ring-slate-200/80 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-xl font-bold text-slate-900">
                    {editingReviewId !== null
                      ? "Update Client Review"
                      : "Add New Client Review"}
                  </h3>
                  {editingReviewId !== null && (
                    <button
                      type="button"
                      onClick={resetReviewForm}
                      className="text-xs font-bold text-slate-500 hover:text-slate-800"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <input
                    required
                    placeholder="Client Full Name"
                    value={newReview.clientName}
                    onChange={(e) =>
                      setNewReview({ ...newReview, clientName: e.target.value })
                    }
                    className="rounded-lg border border-slate-200 border-l-[3.5px] border-l-[#118A36] bg-white px-4 py-2.5 text-sm text-slate-800"
                  />
                  <input
                    required
                    placeholder="Role (e.g. Founder, Creative Director)"
                    value={newReview.role}
                    onChange={(e) =>
                      setNewReview({ ...newReview, role: e.target.value })
                    }
                    className="rounded-lg border border-slate-200 border-l-[3.5px] border-l-[#118A36] bg-white px-4 py-2.5 text-sm text-slate-800"
                  />
                  <input
                    required
                    placeholder="Company / Brand"
                    value={newReview.company}
                    onChange={(e) =>
                      setNewReview({ ...newReview, company: e.target.value })
                    }
                    className="rounded-lg border border-slate-200 border-l-[3.5px] border-l-[#118A36] bg-white px-4 py-2.5 text-sm text-slate-800"
                  />
                  <select
                    value={newReview.rating}
                    onChange={(e) =>
                      setNewReview({ ...newReview, rating: Number(e.target.value) })
                    }
                    className="rounded-lg border border-slate-200 border-l-[3.5px] border-l-[#118A36] bg-white px-4 py-2.5 text-sm text-slate-800"
                  >
                    <option value={5}>5 Stars</option>
                    <option value={4}>4 Stars</option>
                    <option value={3}>3 Stars</option>
                    <option value={2}>2 Stars</option>
                    <option value={1}>1 Star</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-center">
                  <input
                    placeholder="Reviewer / Owner Photo URL (optional) or Upload ->"
                    value={newReview.avatarUrl}
                    onChange={(e) =>
                      setNewReview({ ...newReview, avatarUrl: e.target.value })
                    }
                    className="sm:col-span-8 rounded-lg border border-slate-200 border-l-[3.5px] border-l-[#118A36] bg-white px-4 py-2.5 text-sm text-slate-800"
                  />
                  <label className="sm:col-span-4 inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#118A36] bg-[#EBF7E3]/70 px-4 py-2.5 text-xs font-bold text-[#118A36] transition hover:bg-[#118A36] hover:text-white">
                    <Upload className="h-4 w-4" />
                    {uploadingImg ? "Uploading..." : "Upload Photo"}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleReviewAvatarUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <textarea
                  required
                  rows={3}
                  placeholder="Client review message..."
                  value={newReview.quote}
                  onChange={(e) =>
                    setNewReview({ ...newReview, quote: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 border-l-[3.5px] border-l-[#118A36] bg-white px-4 py-2.5 text-sm text-slate-800"
                />

                <label className="flex items-center gap-2 text-xs font-bold text-slate-700">
                  <input
                    type="checkbox"
                    checked={newReview.featured}
                    onChange={(e) =>
                      setNewReview({ ...newReview, featured: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#118A36]"
                  />
                  Publish live on the website immediately
                </label>

                <button
                  type="submit"
                  className="rounded-lg bg-[#118A36] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#0D722B]"
                >
                  {editingReviewId !== null ? "Update Review" : "Save Review"}
                </button>
              </form>
            )}

            {reviews.length === 0 ? (
              <div className="rounded-2xl bg-white p-12 text-center shadow-sm ring-1 ring-slate-200/80">
                <Star className="mx-auto h-10 w-10 text-slate-400" />
                <h3 className="mt-4 font-display text-xl font-bold text-slate-900">
                  No client reviews yet
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  Reviews submitted by visitors on the website will appear here for
                  approval, editing, or deletion.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {reviews.map((r) => (
                  <div
                    key={r.id}
                    className={cn(
                      "flex flex-col justify-between rounded-xl border bg-white p-5 shadow-sm",
                      r.featured
                        ? "border-slate-200 border-l-[4px] border-l-[#118A36]"
                        : "border-amber-200 border-l-[4px] border-l-amber-500 bg-amber-50/30"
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
                              <h4 className="font-display text-base font-bold text-slate-900">
                                {r.clientName}
                              </h4>
                              <span
                                className={cn(
                                  "rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider",
                                  r.featured
                                    ? "bg-[#EBF7E3] text-[#118A36]"
                                    : "bg-amber-100 text-amber-700"
                                )}
                              >
                                {r.featured ? "Published" : "Pending Approval"}
                              </span>
                            </div>
                            <p className="text-xs font-semibold text-slate-500">
                              {r.role}
                              {r.company ? ` • ${r.company}` : ""}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: r.rating }).map((_, i) => (
                            <Star
                              key={i}
                              className="h-3.5 w-3.5 fill-[#118A36] text-[#118A36]"
                            />
                          ))}
                        </div>
                      </div>

                      <p className="mt-3 text-xs leading-relaxed text-slate-700">
                        &ldquo;{r.quote}&rdquo;
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-3">
                      <button
                        type="button"
                        onClick={() => handleToggleReviewPublish(r)}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition",
                          r.featured
                            ? "border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-200"
                            : "bg-[#118A36] text-white hover:bg-[#0D722B]"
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
                            Approve &amp; Publish
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => startEditReview(r)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#118A36]/25 bg-[#EBF7E3] px-3 py-1.5 text-xs font-bold text-[#118A36] hover:bg-[#118A36] hover:text-white"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteReview(r.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
