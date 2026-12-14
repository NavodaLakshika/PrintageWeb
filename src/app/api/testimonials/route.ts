import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { DEMO_TESTIMONIALS, shouldQueryDb, withDbTimeout } from "@/lib/demo-data";

const createTestimonialSchema = z.object({
  clientName: z.string().trim().min(2, "Name is required"),
  role: z.string().trim().min(2, "Role or title is required").default("Verified Client"),
  company: z.string().trim().default("Printage Client"),
  quote: z.string().trim().min(10, "Please share at least 10 characters in your review"),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  avatarUrl: z.string().trim().optional(),
  featured: z.boolean().optional(),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const includeAll = searchParams.get("all") === "1";

  if (includeAll) {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  if (!shouldQueryDb()) {
    return NextResponse.json({
      testimonials: DEMO_TESTIMONIALS,
      dbConnected: false,
      demoMode: true,
    });
  }

  try {
    const testimonials = await withDbTimeout(
      prisma.testimonial.findMany({
        ...(includeAll ? {} : { where: { featured: true } }),
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      })
    );
    return NextResponse.json({ testimonials, dbConnected: true });
  } catch (error) {
    console.error("GET /api/testimonials error (serving demo reviews):", error);
    return NextResponse.json({
      testimonials: DEMO_TESTIMONIALS,
      dbConnected: false,
      demoMode: true,
    });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createTestimonialSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid review data" },
        { status: 400 }
      );
    }

    const session = await getAdminSession();
    const d = parsed.data;

    // Public users submit reviews for admin moderation (featured: false).
    // Logged-in admins can publish immediately (featured: true).
    const isFeatured = session ? (d.featured ?? true) : false;

    try {
      const created = await prisma.testimonial.create({
        data: {
          clientName: d.clientName,
          role: d.role || "Verified Client",
          company: d.company || "Printage Client",
          quote: d.quote,
          rating: d.rating,
          ...(d.avatarUrl ? { avatarBg: d.avatarUrl } : {}),
          featured: isFeatured,
        },
      });

      return NextResponse.json(
        {
          testimonial: created,
          pendingApproval: !isFeatured,
          message: isFeatured
            ? "Review published live!"
            : "Thank you! Your review has been submitted and is awaiting studio approval.",
        },
        { status: 201 }
      );
    } catch (dbErr) {
      console.warn("POST /api/testimonials DB unavailable (demo mode):", dbErr);
      return NextResponse.json(
        {
          testimonial: {
            id: Date.now(),
            clientName: d.clientName,
            role: d.role || "Verified Client",
            company: d.company || "Printage Client",
            quote: d.quote,
            rating: d.rating,
            avatarBg: d.avatarUrl || "from-[#118A36] to-[#7AC143]",
            featured: isFeatured,
          },
          pendingApproval: !isFeatured,
          demoMode: true,
          message: "Thank you! Review received in demo mode.",
        },
        { status: 201 }
      );
    }
  } catch (error) {
    console.error("POST /api/testimonials error:", error);
    return NextResponse.json(
      { error: "Failed to submit review." },
      { status: 500 }
    );
  }
}

