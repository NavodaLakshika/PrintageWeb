import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { safeJsonParseArray, slugify } from "@/lib/utils";
import { DEMO_SERVICES } from "@/lib/demo-data";

const createServiceSchema = z.object({
  title: z.string().trim().min(2, "Title is required"),
  subtitle: z.string().trim().min(2, "Subtitle is required"),
  description: z.string().trim().min(5, "Description is required"),
  priceFrom: z.string().trim().min(1, "Starting price is required"),
  turnaround: z.string().trim().min(1, "Turnaround time is required"),
  features: z.array(z.string()).default([]),
  iconName: z.enum(["Palette", "Layers", "Sparkles", "Rocket"]).default("Sparkles"),
  sortOrder: z.coerce.number().int().default(0),
});

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = Math.max(1, Number(searchParams.get("page") || "1") || 1);
    const limitParam = searchParams.get("limit");
    const limit = limitParam
      ? Math.min(50, Math.max(1, Number(limitParam) || 8))
      : 50;
    const search = (searchParams.get("search") || "").trim();

    const where = search
      ? {
          OR: [
            { title: { contains: search } },
            { subtitle: { contains: search } },
            { description: { contains: search } },
            { priceFrom: { contains: search } },
            { turnaround: { contains: search } },
            { features: { contains: search } },
          ],
        }
      : {};

    const [total, services] = await Promise.all([
      prisma.service.count({ where }),
      prisma.service.findMany({
        where,
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return NextResponse.json({
      services: services.map((s) => ({
        ...s,
        features: safeJsonParseArray(s.features),
      })),
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      dbConnected: true,
    });
  } catch (error) {
    console.error("GET /api/services error (serving demo packages):", error);
    const { searchParams } = new URL(request.url);
    const page = Math.max(1, Number(searchParams.get("page") || "1") || 1);
    const limitParam = searchParams.get("limit");
    const limit = limitParam
      ? Math.min(50, Math.max(1, Number(limitParam) || 8))
      : 50;
    const search = (searchParams.get("search") || "").trim().toLowerCase();

    const filtered = DEMO_SERVICES.filter((s) => {
      if (!search) return true;
      return (
        s.title.toLowerCase().includes(search) ||
        s.subtitle.toLowerCase().includes(search) ||
        s.description.toLowerCase().includes(search) ||
        s.priceFrom.toLowerCase().includes(search) ||
        s.turnaround.toLowerCase().includes(search) ||
        s.features.some((f) => f.toLowerCase().includes(search))
      );
    });

    const total = filtered.length;
    const paged = filtered.slice((page - 1) * limit, page * limit);
    return NextResponse.json({
      services: paged,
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
    const parsed = createServiceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid service data" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const slug = `${slugify(d.title)}-${Date.now().toString().slice(-4)}`;

    const created = await prisma.service.create({
      data: {
        title: d.title,
        slug,
        subtitle: d.subtitle,
        description: d.description,
        priceFrom: d.priceFrom,
        turnaround: d.turnaround,
        features: JSON.stringify(d.features),
        iconName: d.iconName,
        sortOrder: d.sortOrder,
      },
    });

    return NextResponse.json(
      {
        service: {
          ...created,
          features: safeJsonParseArray(created.features),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/services error:", error);
    return NextResponse.json(
      { error: "Failed to create service package." },
      { status: 500 }
    );
  }
}

