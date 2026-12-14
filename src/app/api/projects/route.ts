import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { safeJsonParseArray, slugify } from "@/lib/utils";
import { DEMO_PROJECTS } from "@/lib/demo-data";

const createProjectSchema = z.object({
  title: z.string().trim().min(2, "Title is required"),
  client: z.string().trim().min(2, "Client name is required"),
  year: z.string().trim().default("2026"),
  tagline: z.string().trim().min(2, "Short tagline is required"),
  description: z.string().trim().min(5, "Description is required"),
  coverImage: z.string().trim().min(1, "Image URL or uploaded path is required"),
  deliverables: z.array(z.string()).default(["Brand Identity", "Print Specs"]),
  categoryId: z.coerce.number().int().positive(),
  accentFrom: z.string().default("#118A36"),
  accentTo: z.string().default("#7AC143"),
  featured: z.boolean().default(false),
});

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = Math.max(1, Number(searchParams.get("page") || "1") || 1);
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") || "12") || 12));
    const category = searchParams.get("category") || "all";
    const search = (searchParams.get("search") || "").trim();

    const where: Record<string, unknown> = {};
    if (category && category !== "all") {
      where.category = { slug: category };
    }
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { client: { contains: search } },
        { tagline: { contains: search } },
        { description: { contains: search } },
      ];
    }

    const [total, projects] = await Promise.all([
      prisma.project.count({ where }),
      prisma.project.findMany({
        where,
        include: { category: true },
        orderBy: [{ featured: "desc" }, { createdAt: "desc" }, { id: "desc" }],
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return NextResponse.json({
      projects: projects.map((p) => ({
        ...p,
        deliverables: safeJsonParseArray(p.deliverables),
      })),
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      dbConnected: true,
    });
  } catch (error) {
    console.error("GET /api/projects error (serving demo projects):", error);
    const { searchParams } = new URL(request.url);
    const page = Math.max(1, Number(searchParams.get("page") || "1") || 1);
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") || "12") || 12));
    const category = searchParams.get("category") || "all";
    const search = (searchParams.get("search") || "").trim().toLowerCase();

    const filtered = DEMO_PROJECTS.filter((p) => {
      if (category && category !== "all" && p.category.slug !== category) return false;
      if (!search) return true;
      return (
        p.title.toLowerCase().includes(search) ||
        p.client.toLowerCase().includes(search) ||
        p.tagline.toLowerCase().includes(search) ||
        p.description.toLowerCase().includes(search)
      );
    });

    const total = filtered.length;
    const paged = filtered.slice((page - 1) * limit, page * limit);
    return NextResponse.json({
      projects: paged,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      dbConnected: false,
      demoMode: true,
    });
  }
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = createProjectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid project payload" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const slug = `${slugify(data.title)}-${Date.now().toString().slice(-5)}`;

    const created = await prisma.project.create({
      data: {
        title: data.title,
        slug,
        client: data.client,
        year: data.year,
        tagline: data.tagline,
        description: data.description,
        coverImage: data.coverImage,
        deliverables: JSON.stringify(data.deliverables),
        categoryId: data.categoryId,
        accentFrom: data.accentFrom,
        accentTo: data.accentTo,
        featured: data.featured,
      },
      include: { category: true },
    });

    return NextResponse.json(
      {
        project: {
          ...created,
          deliverables: safeJsonParseArray(created.deliverables),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/projects error:", error);
    return NextResponse.json(
      { error: "Failed to save project to database." },
      { status: 500 }
    );
  }
}
