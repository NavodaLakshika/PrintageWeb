import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { safeJsonParseArray } from "@/lib/utils";

const updateProjectSchema = z.object({
  title: z.string().trim().min(2).optional(),
  client: z.string().trim().min(2).optional(),
  year: z.string().trim().optional(),
  tagline: z.string().trim().min(2).optional(),
  description: z.string().trim().min(5).optional(),
  coverImage: z.string().trim().min(1).optional(),
  deliverables: z.array(z.string()).optional(),
  categoryId: z.coerce.number().int().positive().optional(),
  featured: z.boolean().optional(),
  published: z.boolean().optional(),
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
  const projectId = Number(id);
  if (!Number.isInteger(projectId)) {
    return NextResponse.json({ error: "Invalid project ID" }, { status: 400 });
  }

  try {
    const body = await request.json();
    const parsed = updateProjectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update payload" },
        { status: 400 }
      );
    }

    const { deliverables, ...rest } = parsed.data;
    const updated = await prisma.project.update({
      where: { id: projectId },
      data: {
        ...rest,
        ...(deliverables ? { deliverables: JSON.stringify(deliverables) } : {}),
      },
      include: { category: true },
    });

    return NextResponse.json({
      project: {
        ...updated,
        deliverables: safeJsonParseArray(updated.deliverables),
      },
    });
  } catch (error) {
    console.error("PATCH /api/projects/[id] error:", error);
    return NextResponse.json(
      { error: "Could not update project in MySQL." },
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

  const { id } = await context.params;
  const projectId = Number(id);
  if (!Number.isInteger(projectId)) {
    return NextResponse.json({ error: "Invalid project ID" }, { status: 400 });
  }

  try {
    await prisma.project.delete({ where: { id: projectId } });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("DELETE /api/projects/[id] error:", error);
    return NextResponse.json(
      { error: "Could not delete project (ensure MySQL is connected)." },
      { status: 500 }
    );
  }
}
