import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

const updateSchema = z.object({
  status: z.enum(["NEW", "IN_PROGRESS", "COMPLETED", "ARCHIVED"]),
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
  const inquiryId = Number(id);
  if (!Number.isInteger(inquiryId)) {
    return NextResponse.json({ error: "Invalid inquiry ID" }, { status: 400 });
  }

  const body = await request.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid status value" }, { status: 400 });
  }

  try {
    const updated = await prisma.inquiry.update({
      where: { id: inquiryId },
      data: { status: parsed.data.status },
    });
    return NextResponse.json({ inquiry: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update inquiry." }, { status: 500 });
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
  const inquiryId = Number(id);
  if (!Number.isInteger(inquiryId)) {
    return NextResponse.json({ error: "Invalid inquiry ID" }, { status: 400 });
  }

  try {
    await prisma.inquiry.delete({ where: { id: inquiryId } });
    return NextResponse.json({ deleted: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete inquiry." }, { status: 500 });
  }
}

