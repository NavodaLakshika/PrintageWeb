import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { slugify } from "@/lib/utils";

const updateCategorySchema = z.object({
  name: z.string().trim().min(2).optional(),
  accentColor: z.string().trim().min(4).optional(),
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
      return NextResponse.json({ error: "Invalid category ID" }, { status: 400 });
    }

    const body = await request.json();
    const parsed = updateCategorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid category data" },
        { status: 400 }
      );
    }

    const updated = await prisma.category.update({
      where: { id: numericId },
      data: {
        ...(parsed.data.name
          ? { name: parsed.data.name, slug: slugify(parsed.data.name) }
          : {}),
        ...(parsed.data.accentColor
          ? { accentColor: parsed.data.accentColor }
          : {}),
      },
      include: {
        _count: {
          select: { projects: true },
        },
      },
    });

    return NextResponse.json({ category: updated });
  } catch (error) {
    console.error("PATCH /api/categories/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update category." },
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
      return NextResponse.json({ error: "Invalid category ID" }, { status: 400 });
    }

    const linkedCount = await prisma.project.count({
      where: { categoryId: numericId },
    });
    if (linkedCount > 0) {
      return NextResponse.json(
        {
          error: `Cannot delete: ${linkedCount} design(s) still use this category. Reassign them first.`,
        },
        { status: 400 }
      );
    }

    await prisma.category.delete({ where: { id: numericId } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/categories/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete category." },
      { status: 500 }
    );
  }
}

