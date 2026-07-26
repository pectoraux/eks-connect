import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";

export const runtime = "nodejs";

// POST /api/auth/signup — adds the user to the waitlist (does NOT create an account).
// The admin approves waitlist entries to create real accounts.
export async function POST(req: NextRequest) {
  try {
    const { email, name, userType, intentions } = await req.json();
    if (!email) return Response.json({ error: "Email required" }, { status: 400 });

    const normalized = email.toLowerCase().trim();
    // Check if already a user
    const existingUser = await db.user.findUnique({ where: { email: normalized } });
    if (existingUser) {
      return Response.json({ error: "An account with this email already exists." }, { status: 409 });
    }
    // Check if already on waitlist
    const existingEntry = await db.waitlistEntry.findUnique({ where: { email: normalized } });
    if (existingEntry) {
      return Response.json({
        ok: true,
        alreadyOnWaitlist: true,
        status: existingEntry.status,
        message: "You're already on the waitlist.",
      });
    }

    await db.waitlistEntry.create({
      data: {
        email: normalized,
        name: name || null,
        userType: userType || "member",
        intentions: Array.isArray(intentions) ? intentions : [],
        status: "pending",
      },
    });

    return Response.json({
      ok: true,
      message: "You're on the waitlist! We'll email you when your account is approved.",
    });
  } catch (err) {
    return Response.json({ error: String(err) }, { status: 500 });
  }
}
