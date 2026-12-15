import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { slugify } from "@/lib/utils";

const createCategorySchema = z.object({
  name: z.string().trim().min(2, "Category name is required"),
  accentColor: z.string().trim().min(4).default("#118A36"),
});

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { id: "asc" },
      include: {
        _count: {
          select: { projects: true },
        },
      },
    });
    return NextResponse.json({ categories, dbConnected: true });
  } catch (error) {
    console.error("GET /api/categories error:", error);
    return NextResponse.json(
      { categories: [], error: "Failed to load categories" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = createCategorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid category data" },
        { status: 400 }
      );
    }

    const baseSlug = slugify(parsed.data.name);
    const existing = await prisma.category.findUnique({
      where: { slug: baseSlug },
    });
    const slug = existing
      ? `${baseSlug}-${Date.now().toString().slice(-3)}`
      : baseSlug;

    const created = await prisma.category.create({
      data: {
        name: parsed.data.name,
        slug,
        accentColor: parsed.data.accentColor,
      },
      include: {
        _count: {
          select: { projects: true },
        },
      },
    });

    return NextResponse.json({ category: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/categories error:", error);
    return NextResponse.json(
      { error: "Failed to create category." },
      { status: 500 }
    );
  }
}

