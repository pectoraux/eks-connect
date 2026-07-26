import { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// In-memory recent-shares store (demo only — production uses Redis/DB).
// The web app's Friends "Live browsing" feed reads from GET to show shares
// from the extension in real time.

interface Share {
  id: string;
  userId: string;
  name: string;
  domain: string;
  title: string;
  visibility: string;
  stream: boolean;
  streamTitle?: string;
  streamCategory?: string;
  streamAudience?: string;
  timestamp: number;
}

const recentShares: Share[] = [];
const MAX = 50;

// Sensitive-domain blocklist (defense in depth — the extension enforces this
// first, but the API MUST enforce it too, never trust the client).
const SENSITIVE = /(bank|banque|paypal|paystack|flutterwave|stripe|wise|revolut|mail\.google|gmail|outlook|yahoo|mail\.|gov|\.gov$|hospital|clinic|health|medical|nhs|porn|xvideos|xnxx|onlyfans|redtube|xhamster|metamask|ledger|trezor|coinbase|binance|kraken|wallet|lastpass|1password|bitwarden|dashlane|dropbox|drive\.google|docs\.google|onedrive|workday|bamboohr|greenhouse|lever|adp|paychex|internal|intranet|vpn|\.bank\.|\.hospital\.|\.gov)/i;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      userId,
      name,
      domain,
      title,
      visibility = "public",
      stream = false,
      streamTitle,
      streamCategory,
      streamAudience,
    } = body;

    if (!userId || !domain) {
      return Response.json({ error: "userId and domain required" }, { status: 400 });
    }

    // Defense-in-depth: never allow sensitive domains through the API
    if (SENSITIVE.test(domain)) {
      return Response.json(
        { error: "Sensitive domains cannot be shared", domain },
        { status: 403 }
      );
    }

    const share: Share = {
      id: `sh_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      userId,
      name: name || "Anonymous",
      domain,
      title: title || domain,
      visibility,
      stream,
      streamTitle,
      streamCategory,
      streamAudience,
      timestamp: Date.now(),
    };

    recentShares.unshift(share);
    if (recentShares.length > MAX) recentShares.length = MAX;

    console.log(
      `[api/feed/share] ${stream ? "STREAM" : "PAGE"} from ${share.name}: ${share.domain}`
    );

    return Response.json({ ok: true, share });
  } catch (err) {
    return Response.json({ error: String(err) }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const since = Number(url.searchParams.get("since") || 0);
  const result = recentShares.filter((s) => s.timestamp > since);
  return Response.json({ ok: true, shares: result });
}
