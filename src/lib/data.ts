import { prisma } from "./prisma";
import { safeJsonParseArray } from "./utils";
import {
  DEMO_CATEGORIES,
  DEMO_PROJECTS,
  DEMO_PROMOTIONS,
  DEMO_SERVICES,
  DEMO_TESTIMONIALS,
  DEMO_VIDEOS,
  shouldQueryDb,
  withDbTimeout,
} from "./demo-data";

export interface CategoryDTO {
  id: number;
  name: string;
  slug: string;
  accentColor: string;
}

export interface ProjectDTO {
  id: number;
  title: string;
  slug: string;
  client: string;
  year: string;
  tagline: string;
  description: string;
  deliverables: string[];
  coverImage: string;
  accentFrom: string;
  accentTo: string;
  featured: boolean;
  category: CategoryDTO;
}

export interface ServiceDTO {
  id: number;
  title: string;
  slug: string;
  subtitle: string;
  description: string;
  priceFrom: string;
  turnaround: string;
  features: string[];
  iconName: string;
  gradient: string;
}

export interface TestimonialDTO {
  id: number;
  clientName: string;
  role: string;
  company: string;
  quote: string;
  rating: number;
  avatarBg: string;
}

export interface PromotionDTO {
  id: number;
  title: string;
  badge: string;
  discountText: string;
  description: string;
  promoCode: string | null;
  imageUrl: string | null;
  ctaLabel: string;
  ctaHref: string;
  active: boolean;
}

export interface VideoReelDTO {
  id: number;
  title: string;
  subtitle: string;
  client: string;
  duration: string;
  posterUrl: string;
  videoUrl: string;
  description: string;
  sortOrder: number;
}

function getDemoHomeData() {
  return {
    categories: DEMO_CATEGORIES,
    projects: DEMO_PROJECTS,
    totalProjects: DEMO_PROJECTS.length,
    services: DEMO_SERVICES,
    totalServices: DEMO_SERVICES.length,
    testimonials: DEMO_TESTIMONIALS,
    activePromotion: DEMO_PROMOTIONS.find((p) => p.active) ?? DEMO_PROMOTIONS[0] ?? null,
    videos: DEMO_VIDEOS,
    totalVideos: DEMO_VIDEOS.length,
    dbConnected: false,
  };
}

export async function getHomePageData() {
  if (!shouldQueryDb()) {
    return getDemoHomeData();
  }

  try {
    const [
      categories,
      projects,
      totalProjects,
      services,
      totalServices,
      testimonials,
      activePromotion,
      videos,
      totalVideos,
    ] = await withDbTimeout(
      Promise.all([
        prisma.category.findMany({ orderBy: { id: "asc" } }),
        prisma.project.findMany({
          where: { published: true },
          include: { category: true },
          orderBy: [{ featured: "desc" }, { createdAt: "desc" }, { id: "desc" }],
          take: 18,
        }),
        prisma.project.count({ where: { published: true } }),
        prisma.service.findMany({
          orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
          take: 8,
        }),
        prisma.service.count(),
        prisma.testimonial.findMany({
          where: { featured: true },
          orderBy: { id: "asc" },
        }),
        prisma.promotion.findFirst({
          where: { active: true },
          orderBy: { updatedAt: "desc" },
        }),
        prisma.videoReel.findMany({
          where: { published: true },
          orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }, { id: "desc" }],
          take: 4,
        }),
        prisma.videoReel.count({ where: { published: true } }),
      ])
    );

    const parsedProjects = projects.map((p) => ({
      ...p,
      deliverables: safeJsonParseArray(p.deliverables),
    }));
    const parsedServices = services.map((s) => ({
      ...s,
      features: safeJsonParseArray(s.features),
    }));

    return {
      categories: categories.length > 0 ? categories : DEMO_CATEGORIES,
      projects: parsedProjects.length > 0 ? parsedProjects : DEMO_PROJECTS,
      totalProjects: totalProjects > 0 ? totalProjects : DEMO_PROJECTS.length,
      services: parsedServices.length > 0 ? parsedServices : DEMO_SERVICES,
      totalServices: totalServices > 0 ? totalServices : DEMO_SERVICES.length,
      testimonials: testimonials.length > 0 ? testimonials : DEMO_TESTIMONIALS,
      activePromotion:
        activePromotion ?? DEMO_PROMOTIONS.find((p) => p.active) ?? DEMO_PROMOTIONS[0] ?? null,
      videos: videos.length > 0 ? videos : DEMO_VIDEOS,
      totalVideos: totalVideos > 0 ? totalVideos : DEMO_VIDEOS.length,
      dbConnected: true,
    };
  } catch (error) {
    console.error("Database fetch error (using demo fallback data):", error);
    return getDemoHomeData();
  }
}
