import { NextRequest, NextResponse } from "next/server";
import { createHash, timingSafeEqual } from "crypto";
import { ADMIN_COOKIE_NAME, signAdminToken } from "@/lib/auth/admin-session";

// Simple in-memory rate limiter for brute-force protection (5 attempts / 15 min per IP)
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "unknown";
}

function sha256Equal(a: string, b: string): boolean {
  const hashA = createHash("sha256").update(a).digest();
  const hashB = createHash("sha256").update(b).digest();
  return timingSafeEqual(hashA, hashB);
}

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const now = Date.now();
    const record = loginAttempts.get(ip);

    if (record) {
      if (now < record.resetAt && record.count >= MAX_ATTEMPTS) {
        const retryAfter = Math.ceil((record.resetAt - now) / 1000);
        return NextResponse.json(
          {
            success: false,
            message: `Too many failed attempts. Try again in ${Math.ceil(retryAfter / 60)} minute(s).`,
          },
          {
            status: 429,
            headers: { "Retry-After": String(retryAfter) },
          }
        );
      }
      if (now >= record.resetAt) {
        loginAttempts.delete(ip);
      }
    }

    const body = await req.json();
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body?.password === "string" ? body.password : "";

    if (!email || !password) {
      return NextResponse.json(
        { success: false, message: "Email and password are required." },
        { status: 400 }
      );
    }

    const isProd = process.env.NODE_ENV === "production";
    const expectedEmail =
      process.env.ADMIN_EMAIL?.trim().toLowerCase() ||
      (isProd ? "" : "admin@upgrademarketing.agency");
    const expectedPassword =
      process.env.ADMIN_PASSWORD || (isProd ? "" : "UpgradeMaster2026!");

    if (!expectedEmail || !expectedPassword) {
      return NextResponse.json(
        { success: false, message: "Admin authentication is not configured on the server." },
        { status: 500 }
      );
    }

    const emailMatch = sha256Equal(email, expectedEmail);
    const passwordMatch = sha256Equal(password, expectedPassword);

    if (emailMatch && passwordMatch) {
      const signedToken = await signAdminToken(email);
      if (!signedToken) {
        return NextResponse.json(
          { success: false, message: "Session secret is not configured on the server." },
          { status: 500 }
        );
      }

      loginAttempts.delete(ip);

      const response = NextResponse.json({
        success: true,
        user: {
          email,
          role: "super_admin",
          name: "Agency Administrator",
        },
      });

      response.cookies.set(ADMIN_COOKIE_NAME, signedToken, {
        httpOnly: true,
        secure: isProd,
        sameSite: "strict",
        maxAge: 60 * 60 * 24 * 7,
        path: "/",
      });

      return response;
    }

    // Track failed attempt
    const current = loginAttempts.get(ip);
    if (!current || now >= current.resetAt) {
      loginAttempts.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    } else {
      loginAttempts.set(ip, { count: current.count + 1, resetAt: current.resetAt });
    }

    return NextResponse.json(
      { success: false, message: "Invalid administrative credentials." },
      { status: 401 }
    );
  } catch {
    return NextResponse.json(
      { success: false, message: "Server error during authentication." },
      { status: 500 }
    );
  }
}
