import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const chatSchema = z.object({
  message: z.string().trim().min(1).max(600),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = chatSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please enter a message." }, { status: 400 });
    }

    const q = parsed.data.message.toLowerCase();

    // Fetch live studio data from MySQL so answers stay accurate
    let services: { title: string; priceFrom: string; turnaround: string }[] = [];
    let projectCount = 0;
    try {
      const [dbServices, dbCount] = await Promise.all([
        prisma.service.findMany({
          select: { title: true, priceFrom: true, turnaround: true },
          orderBy: { sortOrder: "asc" },
        }),
        prisma.project.count({ where: { published: true } }),
      ]);
      services = dbServices;
      projectCount = dbCount;
    } catch {
      // Continue gracefully if DB query fails
    }

    // 1. Quote / Booking Intent
    if (
      q.includes("quote") ||
      q.includes("book") ||
      q.includes("hire") ||
      q.includes("start a project") ||
      q.includes("order")
    ) {
      return NextResponse.json({
        reply:
          "I'd love to get your project started! Fill out the quick brief below and our creative director will reply within 24 hours.",
        openQuoteForm: true,
        suggestions: ["View Pricing", "See Portfolio", "Contact Details"],
      });
    }

    // 2. Pricing / Packages / Services Intent
    if (
      q.includes("price") ||
      q.includes("pricing") ||
      q.includes("cost") ||
      q.includes("package") ||
      q.includes("service") ||
      q.includes("how much")
    ) {
      const list =
        services.length > 0
          ? services
              .map((s) => `• ${s.title} — from ${s.priceFrom} (${s.turnaround})`)
              .join("\n")
          : "• Brand Identity Systems\n• Print & Packaging Design\n• Motion Graphics & 3D\n• Social & Campaign Kits";

      return NextResponse.json({
        reply: `Here are our current Printage studio packages:\n\n${list}\n\nWant a custom quote tailored to your exact deliverables?`,
        suggestions: ["Request a Quote", "Delivery Time", "See Portfolio"],
      });
    }

    // 3. Portfolio / Work / Logo / Packaging Intent
    if (
      q.includes("portfolio") ||
      q.includes("work") ||
      q.includes("example") ||
      q.includes("logo") ||
      q.includes("packaging") ||
      q.includes("print")
    ) {
      const countText =
        projectCount > 0 ? `${projectCount} featured studio case studies` : "our latest studio work";
      return NextResponse.json({
        reply: `We specialize in Brand Identity, 300 DPI Press-Ready Print & Packaging (foil, emboss, spot UV), and Campaign Visuals. We currently showcase ${countText} in our Design Gallery right on this page!`,
        actionLink: { label: "Jump to Design Gallery", href: "#portfolio" },
        suggestions: ["3D & Video Reels", "View Pricing", "Request a Quote"],
      });
    }

    // 4. Video / Motion / 3D Intent
    if (q.includes("video") || q.includes("reel") || q.includes("3d") || q.includes("motion")) {
      return NextResponse.json({
        reply:
          "Our Motion & 3D team creates 4K 60fps product commercials, kinetic logo reveals, and social reels delivered in 16:9, 9:16, and 1:1 formats.",
        actionLink: { label: "Watch Video Reels", href: "#videos" },
        suggestions: ["View Pricing", "Request a Quote", "Contact Details"],
      });
    }

    // 5. Turnaround / Time Intent
    if (q.includes("time") || q.includes("long") || q.includes("fast") || q.includes("delivery")) {
      return NextResponse.json({
        reply:
          "Typical studio turnarounds:\n• Social & Campaign Kits: 5–7 days\n• Print & Packaging Design: 1–2 weeks\n• Brand Identity & 3D Motion: 2–3 weeks\n\nNeed a rush launch? Let us know your deadline in a quick quote!",
        suggestions: ["Request a Quote", "View Pricing"],
      });
    }

    // 6. Contact / WhatsApp / Email / Location Intent
    if (
      q.includes("contact") ||
      q.includes("whatsapp") ||
      q.includes("phone") ||
      q.includes("email") ||
      q.includes("call") ||
      q.includes("location")
    ) {
      return NextResponse.json({
        reply:
          "You can reach Printage directly:\n• Email: hello@printage.studio\n• Phone / WhatsApp: +94 77 123 4567\n• Studio: Colombo • Working with clients worldwide\n• Hours: Mon–Sat, 9:00 AM – 6:00 PM",
        actionLink: { label: "Open Contact Form", href: "#contact" },
        suggestions: ["Request a Quote", "View Pricing", "See Portfolio"],
      });
    }

    // 7. Greeting Intent
    if (
      q.startsWith("hi") ||
      q.startsWith("hello") ||
      q.startsWith("hey") ||
      q.includes("good morning") ||
      q.includes("good afternoon")
    ) {
      return NextResponse.json({
        reply:
          "Hello! Welcome to Printage Digital. I can help you explore our design packages, portfolio, 3D video reels, or set up a quick quote. What are you looking to create today?",
        suggestions: ["View Pricing", "See Portfolio", "3D & Video Reels", "Request a Quote"],
      });
    }

    // Default helpful fallback
    return NextResponse.json({
      reply:
        "Thanks for reaching out to Printage Digital! I can share our pricing packages, showcase our branding & packaging work, show 3D video reels, or submit a direct quote to our creative director.",
      suggestions: ["View Pricing", "See Portfolio", "Request a Quote", "Contact Details"],
    });
  } catch {
    return NextResponse.json(
      { error: "Sorry, something went wrong. Please try again." },
      { status: 500 }
    );
  }
}

