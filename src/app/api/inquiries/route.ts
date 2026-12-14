import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { DEMO_INQUIRIES, shouldQueryDb, withDbTimeout } from "@/lib/demo-data";

const inquirySchema = z.object({
  name: z.string().min(2, "Please enter your name"),
  email: z.string().email("Please enter a valid email"),
  phone: z.string().optional().default(""),
  company: z.string().optional().default(""),
  serviceType: z.string().min(2),
  budget: z.string().min(2),
  timeline: z.string().optional().default("Flexible"),
  message: z.string().min(6, "Please tell us a bit more about your project"),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!shouldQueryDb()) {
    return NextResponse.json({
      inquiries: DEMO_INQUIRIES,
      dbConnected: false,
      demoMode: true,
    });
  }

  try {
    const inquiries = await withDbTimeout(
      prisma.inquiry.findMany({
        orderBy: { createdAt: "desc" },
      })
    );
    return NextResponse.json({ inquiries, dbConnected: true });
  } catch (error) {
    console.error("GET /api/inquiries error (serving demo inquiries):", error);
    return NextResponse.json({
      inquiries: DEMO_INQUIRIES,
      dbConnected: false,
      demoMode: true,
    });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = inquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid inquiry data" },
        { status: 400 }
      );
    }

    try {
      const created = await prisma.inquiry.create({
        data: parsed.data,
      });
      return NextResponse.json({ inquiry: created, savedToDb: true }, { status: 201 });
    } catch (dbErr) {
      console.warn("POST /api/inquiries DB unavailable (demo mode):", dbErr);
      return NextResponse.json(
        {
          inquiry: {
            id: Date.now(),
            ...parsed.data,
            status: "NEW",
            createdAt: new Date().toISOString(),
          },
          savedToDb: false,
          demoMode: true,
        },
        { status: 201 }
      );
    }
  } catch (error) {
    console.error("POST /api/inquiries error:", error);
    return NextResponse.json(
      { error: "Failed to save inquiry to database. Please try again." },
      { status: 500 }
    );
  }
}
