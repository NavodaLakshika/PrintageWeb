import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

const updatePromoSchema = z.object({
  active: z.boolean().optional(),
  title: z.string().trim().min(3).optional(),
  badge: z.string().trim().optional(),
  discountText: z.string().trim().optional(),
  description: z.string().trim().optional(),
  promoCode: z.string().trim().nullable().optional(),
  imageUrl: z.string().trim().nullable().optional(),
  ctaLabel: z.string().trim().optional(),
  ctaHref: z.string().trim().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const promoId = Number(id);
  if (!Number.isInteger(promoId)) {
    return NextResponse.json({ error: "Invalid promotion ID" }, { status: 400 });
  }

  try {
    const body = await request.json();
    const parsed = updatePromoSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid update data" }, { status: 400 });
    }

    if (parsed.data.active === true) {
      await prisma.promotion.updateMany({
        where: { id: { not: promoId }, active: true },
        data: { active: false },
      });
    }

    const updated = await prisma.promotion.update({
      where: { id: promoId },
      data: parsed.data,
    });

    return NextResponse.json({ promotion: updated });
  } catch (error) {
    console.error("PATCH /api/promotions/[id] error:", error);
    return NextResponse.json({ error: "Failed to update promotion" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const promoId = Number(id);
  if (!Number.isInteger(promoId)) {
    return NextResponse.json({ error: "Invalid promotion ID" }, { status: 400 });
  }

  try {
    await prisma.promotion.delete({ where: { id: promoId } });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("DELETE /api/promotions/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete promotion" }, { status: 500 });
  }
}

