import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

const updateTestimonialSchema = z.object({
  clientName: z.string().trim().min(2).optional(),
  role: z.string().trim().min(1).optional(),
  company: z.string().trim().optional(),
  quote: z.string().trim().min(5).optional(),
  rating: z.coerce.number().int().min(1).max(5).optional(),
  avatarUrl: z.string().trim().optional(),
  featured: z.boolean().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const numericId = Number(id);
    if (!Number.isFinite(numericId)) {
      return NextResponse.json({ error: "Invalid review ID" }, { status: 400 });
    }

    const body = await request.json();
    const parsed = updateTestimonialSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid review update" },
        { status: 400 }
      );
    }

    const { avatarUrl, ...rest } = parsed.data;
    const updated = await prisma.testimonial.update({
      where: { id: numericId },
      data: {
        ...rest,
        ...(avatarUrl !== undefined
          ? { avatarBg: avatarUrl || "from-[#118A36] to-[#7AC143]" }
          : {}),
      },
    });

    return NextResponse.json({ testimonial: updated });
  } catch (error) {
    console.error("PATCH /api/testimonials/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update review." },
      { status: 500 }
    );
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

  try {
    const { id } = await context.params;
    const numericId = Number(id);
    if (!Number.isFinite(numericId)) {
      return NextResponse.json({ error: "Invalid review ID" }, { status: 400 });
    }

    await prisma.testimonial.delete({ where: { id: numericId } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/testimonials/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete review." },
      { status: 500 }
    );
  }
}

