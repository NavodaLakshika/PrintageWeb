import React from "react";
import { prisma } from "@/lib/prisma";
import { DEMO_TESTIMONIALS, shouldQueryDb, withDbTimeout } from "@/lib/demo-data";
import { Navbar } from "@/components/sections/Navbar";
import { WriteReviewClient } from "@/components/sections/WriteReviewClient";
import { Footer } from "@/components/sections/Footer";
import { ChatWidget } from "@/components/ui/ChatWidget";
import type { TestimonialDTO } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Write a Review | Printage DIGITAL",
  description:
    "Share your experience with Printage DIGITAL and read verified reviews from our clients.",
};

export default async function ReviewsPage() {
  let publishedReviews: TestimonialDTO[] = [];
  if (!shouldQueryDb()) {
    publishedReviews = DEMO_TESTIMONIALS;
  } else {
    try {
      const list = await withDbTimeout(
        prisma.testimonial.findMany({
          where: { featured: true },
          orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        })
      );
      publishedReviews = list.length > 0 ? list : DEMO_TESTIMONIALS;
    } catch {
      publishedReviews = DEMO_TESTIMONIALS;
    }
  }

  return (
    <main className="min-h-screen bg-[#FAFDFB] text-[#0B2214]">
      <Navbar />

      {/* Crisp Printage Reviews Page Header */}
      <section className="border-b border-[#118A36]/12 bg-white pb-10 pt-28 sm:pt-32">
        <div className="mx-auto max-w-6xl px-4 text-center sm:px-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#EBF7E3] px-3.5 py-1 text-[11px] font-bold tracking-wide text-[#118A36]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#7AC143]" />
            Client Feedback
          </div>
          <h1 className="mt-3 font-sans text-4xl font-black tracking-tight text-[#0B2214] sm:text-5xl">
            Write a{" "}
            <span className="text-[#118A36]">Review</span>
          </h1>
          <p className="mx-auto mt-2.5 max-w-xl text-xs leading-relaxed text-slate-500 sm:text-sm">
            Worked with Printage DIGITAL on a brand identity, packaging print,
            or 3D video reel? We&rsquo;d love to hear your honest feedback.
          </p>
        </div>
      </section>

      <WriteReviewClient publishedReviews={publishedReviews} />

      <Footer />
      <ChatWidget />
    </main>
  );
}

