import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const REACTION_TYPES = ["LIKE", "LOVE", "FIRE", "WOW"] as const;

const toggleSchema = z.object({
  type: z.enum(REACTION_TYPES),
  visitorId: z.string().trim().min(4).max(100),
});

async function getSummary(videoId: number, visitorId?: string | null) {
  const grouped = await prisma.videoReaction.groupBy({
    by: ["type"],
    where: { videoId },
    _count: { _all: true },
  });

  const counts: Record<string, number> = { LIKE: 0, LOVE: 0, FIRE: 0, WOW: 0 };
  let total = 0;
  for (const row of grouped) {
    if (row.type in counts) counts[row.type] = row._count._all;
    total += row._count._all;
  }

  let userReactions: string[] = [];
  if (visitorId) {
    const mine = await prisma.videoReaction.findMany({
      where: { videoId, visitorId },
      select: { type: true },
    });
    userReactions = mine.map((m) => m.type);
  }

  return { counts, total, userReactions };
}

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const videoId = Number(id);
  if (!Number.isInteger(videoId)) {
    return NextResponse.json({ error: "Invalid video ID" }, { status: 400 });
  }

  const { searchParams } = new URL(request.url);
  const visitorId = searchParams.get("visitorId");

  try {
    return NextResponse.json(await getSummary(videoId, visitorId));
  } catch (error) {
    console.error("GET /api/videos/[id]/reactions error:", error);
    return NextResponse.json(
      { counts: { LIKE: 0, LOVE: 0, FIRE: 0, WOW: 0 }, total: 0, userReactions: [] },
      { status: 500 }
    );
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const videoId = Number(id);
  if (!Number.isInteger(videoId)) {
    return NextResponse.json({ error: "Invalid video ID" }, { status: 400 });
  }

  try {
    const body = await request.json();
    const parsed = toggleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid reaction" }, { status: 400 });
    }

    const { type, visitorId } = parsed.data;
    const existingAll = await prisma.videoReaction.findMany({
      where: { videoId, visitorId },
    });

    const same = existingAll.find((r) => r.type === type);
    if (same) {
      await prisma.videoReaction.delete({ where: { id: same.id } });
    } else {
      if (existingAll.length > 0) {
        await prisma.videoReaction.deleteMany({ where: { videoId, visitorId } });
      }
      await prisma.videoReaction.create({
        data: { videoId, visitorId, type },
      });
    }

    return NextResponse.json(await getSummary(videoId, visitorId));
  } catch (error) {
    console.error("POST /api/videos/[id]/reactions error:", error);
    return NextResponse.json({ error: "Failed to save reaction" }, { status: 500 });
  }
}

