import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { safeJsonParseArray } from "@/lib/utils";

const updateServiceSchema = z.object({
  title: z.string().trim().min(2).optional(),
  subtitle: z.string().trim().min(2).optional(),
  description: z.string().trim().min(5).optional(),
  priceFrom: z.string().trim().min(1).optional(),
  turnaround: z.string().trim().min(1).optional(),
  features: z.array(z.string()).optional(),
  iconName: z.enum(["Palette", "Layers", "Sparkles", "Rocket"]).optional(),
  sortOrder: z.coerce.number().int().optional(),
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
  const serviceId = Number(id);
  if (!Number.isInteger(serviceId)) {
    return NextResponse.json({ error: "Invalid service ID" }, { status: 400 });
  }

  try {
    const body = await request.json();
    const parsed = updateServiceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid service update data" },
        { status: 400 }
      );
    }

    const { features, ...rest } = parsed.data;
    const updated = await prisma.service.update({
      where: { id: serviceId },
      data: {
        ...rest,
        ...(features ? { features: JSON.stringify(features) } : {}),
      },
    });

    return NextResponse.json({
      service: {
        ...updated,
        features: safeJsonParseArray(updated.features),
      },
    });
  } catch (error) {
    console.error("PATCH /api/services/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update service package." },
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
  const serviceId = Number(id);
  if (!Number.isInteger(serviceId)) {
    return NextResponse.json({ error: "Invalid service ID" }, { status: 400 });
  }

  try {
    await prisma.service.delete({ where: { id: serviceId } });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("DELETE /api/services/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete service package." },
      { status: 500 }
    );
  }
}

