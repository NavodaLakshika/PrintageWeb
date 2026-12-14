import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const REACTION_TYPES = ["LIKE", "LOVE", "CARE", "HAHA", "WOW", "FIRE"] as const;

const toggleSchema = z.object({
  type: z.enum(REACTION_TYPES),
  visitorId: z.string().trim().min(4).max(100),
});

async function getReactionSummary(projectId: number, visitorId?: string | null) {
  const grouped = await prisma.projectReaction.groupBy({
    by: ["type"],
    where: { projectId },
    _count: { _all: true },
  });

  const counts: Record<string, number> = {
    LIKE: 0,
    LOVE: 0,
    CARE: 0,
    HAHA: 0,
    WOW: 0,
    FIRE: 0,
  };
  let total = 0;

  for (const row of grouped) {
    if (row.type in counts) {
      counts[row.type] = row._count._all;
    }
    total += row._count._all;
  }

  let userReactions: string[] = [];
  if (visitorId) {
    const mine = await prisma.projectReaction.findMany({
      where: { projectId, visitorId },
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
  const projectId = Number(id);
  if (!Number.isInteger(projectId)) {
    return NextResponse.json({ error: "Invalid project ID" }, { status: 400 });
  }

  const { searchParams } = new URL(request.url);
  const visitorId = searchParams.get("visitorId");

  try {
    const summary = await getReactionSummary(projectId, visitorId);
    return NextResponse.json(summary);
  } catch (error) {
    console.error("GET /api/projects/[id]/reactions error:", error);
    return NextResponse.json(
      {
        counts: { LIKE: 0, LOVE: 0, CARE: 0, HAHA: 0, WOW: 0, FIRE: 0 },
        total: 0,
        userReactions: [],
      },
      { status: 500 }
    );
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const projectId = Number(id);
  if (!Number.isInteger(projectId)) {
    return NextResponse.json({ error: "Invalid project ID" }, { status: 400 });
  }

  try {
    const body = await request.json();
    const parsed = toggleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid reaction payload" }, { status: 400 });
    }

    const { type, visitorId } = parsed.data;

    // One active reaction per visitor per project (Facebook-style switch or untoggle)
    const existingAll = await prisma.projectReaction.findMany({
      where: { projectId, visitorId },
    });

    const same = existingAll.find((r) => r.type === type);
    if (same) {
      await prisma.projectReaction.delete({ where: { id: same.id } });
    } else {
      if (existingAll.length > 0) {
        await prisma.projectReaction.deleteMany({
          where: { projectId, visitorId },
        });
      }
      await prisma.projectReaction.create({
        data: { projectId, visitorId, type },
      });
    }

    const summary = await getReactionSummary(projectId, visitorId);
    return NextResponse.json(summary);
  } catch (error) {
    console.error("POST /api/projects/[id]/reactions error:", error);
    return NextResponse.json({ error: "Failed to save reaction" }, { status: 500 });
  }
}
