import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const feedbackSchema = z.object({
  authorName: z.string().trim().min(2, "Please enter your name").max(80),
  comment: z.string().trim().min(3, "Please enter your feedback").max(500),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const videoId = Number(id);
  if (!Number.isInteger(videoId)) {
    return NextResponse.json({ error: "Invalid video ID" }, { status: 400 });
  }

  try {
    const feedbacks = await prisma.videoFeedback.findMany({
      where: { videoId },
      orderBy: { createdAt: "desc" },
      take: 30,
    });
    return NextResponse.json({ feedbacks, total: feedbacks.length });
  } catch (error) {
    console.error("GET /api/videos/[id]/feedback error:", error);
    return NextResponse.json({ feedbacks: [], total: 0 }, { status: 500 });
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
    const parsed = feedbackSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid feedback" },
        { status: 400 }
      );
    }

    const created = await prisma.videoFeedback.create({
      data: {
        videoId,
        authorName: parsed.data.authorName,
        comment: parsed.data.comment,
      },
    });
    return NextResponse.json({ feedback: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/videos/[id]/feedback error:", error);
    return NextResponse.json({ error: "Failed to save feedback" }, { status: 500 });
  }
}

