import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createSessionToken, SESSION_COOKIE_NAME } from "@/lib/auth";
import { DEMO_ADMIN_ACCOUNTS } from "@/lib/demo-data";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid email or password format." },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;
    const normalizedEmail = email.toLowerCase().trim();

    let userPayload: {
      userId: number;
      email: string;
      name: string;
      role: string;
    } | null = null;
    let demoMode = false;

    // 1. Instant hardcoded demo login (zero DB connection wait time)
    const demoAccount = DEMO_ADMIN_ACCOUNTS.find(
      (acc) => acc.email.toLowerCase() === normalizedEmail && acc.password === password
    );
    if (demoAccount) {
      userPayload = {
        userId: demoAccount.id,
        email: demoAccount.email,
        name: demoAccount.name,
        role: demoAccount.role,
      };
      demoMode = !process.env.DATABASE_URL;
    }

    // 2. Otherwise check MySQL database if configured
    if (!userPayload && process.env.DATABASE_URL) {
      try {
        const user = await prisma.adminUser.findUnique({
          where: { email: normalizedEmail },
        });

        if (user) {
          const valid = await bcrypt.compare(password, user.passwordHash);
          if (valid) {
            userPayload = {
              userId: user.id,
              email: user.email,
              name: user.name,
              role: user.role,
            };
          }
        }
      } catch (dbErr) {
        console.warn("Database unavailable during login:", dbErr);
      }
    }

    if (!userPayload) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const token = await createSessionToken(userPayload);
    const response = NextResponse.json({ user: userPayload, demoMode });
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Unable to sign in. Please verify your MySQL database connection." },
      { status: 500 }
    );
  }
}
