import { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// ---------------------------------------------------------------------------
// Profile sync endpoint — the bridge between the extension/mobile and the web.
// ---------------------------------------------------------------------------
// The web app does NOT track browsing itself (it can't). Instead, the browser
// extension and mobile app build the interest graph locally and POST anonymized
// embeddings + recent safe activity here. The web app reads it via GET to show
// real data instead of simulation.
//
// PRIVACY: only anonymized data is accepted. The endpoint rejects any payload
// containing raw URLs. Only interest names, levels, weights, and safe page
// summaries (domain + title + category, never full URL) are stored.
// ---------------------------------------------------------------------------

export interface SyncedInterest {
  name: string;
  level: number; // 0..5
  weight: number; // 0..1
  trend: "rising" | "stable" | "falling";
  category: string;
}

export interface SyncedActivity {
  domain: string;
  title: string;
  category: string;
  seconds: number;
  timestamp: number;
}

export interface SyncedProfile {
  userId: string;
  source: "extension" | "mobile" | "web";
  interests: SyncedInterest[];
  activity: SyncedActivity[];
  stats: { totalPages: number; totalSeconds: number; privateBlocked: number };
  lastSync: number;
}

// In-memory store keyed by userId (demo). Production: Prisma + Postgres.
const store = new Map<string, SyncedProfile>();

// Defense-in-depth: reject any payload containing raw URLs
function containsRawUrl(obj: unknown): boolean {
  const json = JSON.stringify(obj);
  return /https?:\/\//i.test(json);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, source, interests, activity, stats } = body;

    if (!userId) {
      return Response.json({ error: "userId required" }, { status: 400 });
    }
    if (!["extension", "mobile", "web"].includes(source)) {
      return Response.json({ error: "invalid source" }, { status: 400 });
    }
    // Never accept raw URLs
    if (containsRawUrl({ interests, activity })) {
      return Response.json(
        { error: "Raw URLs are not accepted. Send anonymized data only." },
        { status: 400 }
      );
    }

    const profile: SyncedProfile = {
      userId,
      source,
      interests: Array.isArray(interests) ? interests.slice(0, 50) : [],
      activity: Array.isArray(activity) ? activity.slice(0, 30) : [],
      stats: stats || { totalPages: 0, totalSeconds: 0, privateBlocked: 0 },
      lastSync: Date.now(),
    };

    store.set(userId, profile);
    console.log(
      `[api/profile/sync] ${source} synced ${profile.interests.length} interests, ${profile.activity.length} activities for ${userId}`
    );

    return Response.json({ ok: true, profile });
  } catch (err) {
    return Response.json({ error: String(err) }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const userId = url.searchParams.get("userId") || "extension-user";
  const profile = store.get(userId);
  if (!profile) {
    return Response.json({
      ok: true,
      connected: false,
      profile: null,
      message: "No data source connected. Install the browser extension or mobile app to sync your interest graph.",
    });
  }
  return Response.json({ ok: true, connected: true, profile });
}
