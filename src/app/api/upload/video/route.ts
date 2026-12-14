import { NextResponse } from "next/server";
import { createWriteStream } from "fs";
import { mkdir, unlink } from "fs/promises";
import path from "path";
import { Readable } from "stream";
import { pipeline } from "stream/promises";
import type { ReadableStream as WebReadableStream } from "stream/web";
import { getAdminSession } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

const ALLOWED_TYPES: Record<string, string> = {
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/ogg": "ogv",
  "video/quicktime": "mov",
  "video/x-m4v": "m4v",
};
const ALLOWED_EXTS = new Set(["mp4", "webm", "ogv", "ogg", "mov", "m4v"]);
const MAX_SIZE_BYTES = 200 * 1024 * 1024; // 200MB

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let targetPath: string | null = null;
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No video file provided." }, { status: 400 });
    }

    const nameExt = file.name.split(".").pop()?.toLowerCase() || "";
    const ext = ALLOWED_TYPES[file.type] || (ALLOWED_EXTS.has(nameExt) ? nameExt : "");
    if (!ext) {
      return NextResponse.json(
        { error: "Only MP4, WebM, OGG, MOV, and M4V videos are allowed." },
        { status: 400 }
      );
    }
    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { error: "Video must be smaller than 200MB." },
        { status: 400 }
      );
    }

    const safeName = `video-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const uploadDir = path.join(process.cwd(), "public", "uploads", "videos");
    await mkdir(uploadDir, { recursive: true });
    targetPath = path.join(uploadDir, safeName);

    // Stream to disk instead of buffering the whole video in memory again
    await pipeline(
      Readable.fromWeb(file.stream() as unknown as WebReadableStream<Uint8Array>),
      createWriteStream(targetPath)
    );

    return NextResponse.json({ url: `/uploads/videos/${safeName}` }, { status: 201 });
  } catch (error) {
    console.error("POST /api/upload/video error:", error);
    if (targetPath) await unlink(targetPath).catch(() => {});
    return NextResponse.json({ error: "Failed to upload video." }, { status: 500 });
  }
}
