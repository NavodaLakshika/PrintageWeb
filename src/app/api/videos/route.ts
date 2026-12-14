import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { DEMO_VIDEOS } from "@/lib/demo-data";

const createVideoSchema = z.object({
  title: z.string().trim().min(2, "Title is required"),
  subtitle: z.string().trim().default("MOTION & 3D"),
  client: z.string().trim().default("Printage Studio"),
  duration: z.string().trim().default("01:00"),
  posterUrl: z.string().trim().optional().default(""),
  videoUrl: z.string().trim().min(1, "Video URL is required"),
  description: z.string().trim().min(5, "Description is required"),
  sortOrder: z.coerce.number().int().default(0),
});

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = Math.max(1, Number(searchParams.get("page") || "1") || 1);
    const limitParam = searchParams.get("limit");
    const limit = limitParam
      ? Math.min(50, Math.max(1, Number(limitParam) || 4))
      : 4;
    const search = (searchParams.get("search") || "").trim();

    const where = {
      published: true,
      ...(search
        ? {
            OR: [
              { title: { contains: search } },
              { subtitle: { contains: search } },
              { client: { contains: search } },
              { description: { contains: search } },
            ],
          }
        : {}),
    };

    const [total, videos] = await Promise.all([
      prisma.videoReel.count({ where }),
      prisma.videoReel.findMany({
        where,
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }, { id: "desc" }],
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return NextResponse.json({
      videos,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      dbConnected: true,
    });
  } catch (error) {
    console.error("GET /api/videos error (serving demo videos):", error);
    const { searchParams } = new URL(request.url);
    const page = Math.max(1, Number(searchParams.get("page") || "1") || 1);
    const limitParam = searchParams.get("limit");
    const limit = limitParam
      ? Math.min(50, Math.max(1, Number(limitParam) || 4))
      : 4;
    const search = (searchParams.get("search") || "").trim().toLowerCase();

    const filtered = DEMO_VIDEOS.filter((v) => {
      if (!search) return true;
      return (
        v.title.toLowerCase().includes(search) ||
        v.subtitle.toLowerCase().includes(search) ||
        v.client.toLowerCase().includes(search) ||
        v.description.toLowerCase().includes(search)
      );
    });

    const total = filtered.length;
    const paged = filtered.slice((page - 1) * limit, page * limit);
    return NextResponse.json({
      videos: paged,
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
    const parsed = createVideoSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid video data" },
        { status: 400 }
      );
    }

    const created = await prisma.videoReel.create({
      data: parsed.data,
    });

    return NextResponse.json({ video: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/videos error:", error);
    return NextResponse.json({ error: "Failed to save video reel." }, { status: 500 });
  }
}

