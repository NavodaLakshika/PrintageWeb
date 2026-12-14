import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { DEMO_PROMOTIONS, shouldQueryDb, withDbTimeout } from "@/lib/demo-data";

const createPromoSchema = z.object({
  title: z.string().trim().min(3, "Title is required"),
  badge: z.string().trim().default("LIMITED OFFER"),
  discountText: z.string().trim().min(2, "Discount highlight is required"),
  description: z.string().trim().min(6, "Description is required"),
  promoCode: z.string().trim().optional().default(""),
  imageUrl: z.string().trim().optional().default(""),
  ctaLabel: z.string().trim().default("Claim Offer Now"),
  ctaHref: z.string().trim().default("#contact"),
  active: z.boolean().default(true),
});

export async function GET() {
  const demoResponse = () => {
    const activePromotion = DEMO_PROMOTIONS.find((p) => p.active) ?? DEMO_PROMOTIONS[0] ?? null;
    return NextResponse.json({
      promotions: DEMO_PROMOTIONS,
      activePromotion,
      dbConnected: false,
      demoMode: true,
    });
  };

  if (!shouldQueryDb()) return demoResponse();

  try {
    const promotions = await withDbTimeout(
      prisma.promotion.findMany({
        orderBy: [{ active: "desc" }, { createdAt: "desc" }],
      })
    );
    const activePromotion = promotions.find((p) => p.active) ?? null;
    return NextResponse.json({ promotions, activePromotion, dbConnected: true });
  } catch (error) {
    console.error("GET /api/promotions error (serving demo promotions):", error);
    return demoResponse();
  }
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = createPromoSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid promotion data" },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // Keep only one active popup at a time for clean UX
    if (data.active) {
      await prisma.promotion.updateMany({
        where: { active: true },
        data: { active: false },
      });
    }

    const created = await prisma.promotion.create({
      data: {
        title: data.title,
        badge: data.badge || "LIMITED OFFER",
        discountText: data.discountText,
        description: data.description,
        promoCode: data.promoCode || null,
        imageUrl: data.imageUrl || null,
        ctaLabel: data.ctaLabel || "Claim Offer Now",
        ctaHref: data.ctaHref || "#contact",
        active: data.active,
      },
    });

    return NextResponse.json({ promotion: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/promotions error:", error);
    return NextResponse.json(
      { error: "Failed to create promotion in MySQL." },
      { status: 500 }
    );
  }
}

