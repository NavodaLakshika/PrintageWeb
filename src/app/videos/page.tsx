import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { DEMO_VIDEOS, shouldQueryDb, withDbTimeout } from "@/lib/demo-data";
import { Navbar } from "@/components/sections/Navbar";
import { AllVideosClient } from "@/components/sections/AllVideosClient";
import { Footer } from "@/components/sections/Footer";
import { ChatWidget } from "@/components/ui/ChatWidget";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "All Videos | Printage DIGITAL",
  description:
    "Watch all Printage DIGITAL 3D motion reels, brand films, packaging animations, and commercial videos.",
};

export default async function VideosPage() {
  let videos: {
    id: number;
    title: string;
    subtitle: string;
    client: string;
    duration: string;
    posterUrl: string;
    videoUrl: string;
    description: string;
    sortOrder: number;
  }[] = [];
  let totalVideos = 0;

  if (!shouldQueryDb()) {
    videos = DEMO_VIDEOS;
    totalVideos = DEMO_VIDEOS.length;
  } else {
    try {
      const [list, count] = await withDbTimeout(
        Promise.all([
          prisma.videoReel.findMany({
            where: { published: true },
            orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }, { id: "desc" }],
            take: 12,
          }),
          prisma.videoReel.count({ where: { published: true } }),
        ])
      );
      videos = list.length > 0 ? list : DEMO_VIDEOS;
      totalVideos = count > 0 ? count : DEMO_VIDEOS.length;
    } catch {
      videos = DEMO_VIDEOS;
      totalVideos = DEMO_VIDEOS.length;
    }
  }

  return (
    <main className="min-h-screen bg-[#FAFDFB] text-[#0B2214]">
      <Navbar />

      {/* Page Header */}
      <section className="border-b border-[#118A36]/12 bg-white pb-10 pt-28 sm:pt-32">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-[#EBF7E3] px-3.5 py-1 text-[11px] font-bold tracking-wide text-[#118A36]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#7AC143]" />
                Complete Video Archive
              </div>
              <h1 className="mt-3 font-sans text-4xl font-black tracking-tight text-[#0B2214] sm:text-5xl">
                All Studio{" "}
                <span className="text-[#118A36]">Videos</span>
              </h1>
              <p className="mt-2.5 max-w-2xl text-xs leading-relaxed text-slate-500 sm:text-sm">
                Watch our full collection of 3D product animations, logo
                reveals, packaging reels, and commercial brand films. Click any
                video to watch in full view, react, or leave feedback.
              </p>
            </div>

            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-[5px] bg-[#118A36] px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-sm transition hover:bg-[#0B5D24]"
            >
              Book a Video Reel
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Complete Searchable & Paginated Video Archive */}
      <AllVideosClient initialVideos={videos} initialTotal={totalVideos} />

      <Footer />
      <ChatWidget />
    </main>
  );
}

