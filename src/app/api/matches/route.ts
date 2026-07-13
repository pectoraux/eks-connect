import { chatJSON } from "@/lib/ai";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface CompatibilityInsight {
  headline: string;
  sharedInterests: string[];
  complementaryInterests: string[];
  compatibility: number;
  reasons: string[];
}

interface MatchesResponse {
  matches: CompatibilityInsight[];
  mode: string;
}

const DEFAULT_INTERESTS = [
  "Artificial Intelligence",
  "Startups & Founders",
  "Machine Learning",
  "Renewable Energy",
];

function staticFallback(mode: string): CompatibilityInsight[] {
  return [
    {
      headline: "The Builder Co-founder",
      sharedInterests: ["Artificial Intelligence", "Startups & Founders"],
      complementaryInterests: ["Sales", "Operations"],
      compatibility: 91,
      reasons: [
        "Strong overlap on your founder-mode and AI building interests.",
        "They bring go-to-market muscle you currently lack.",
        "Compatible timezone and similar stage of venture.",
      ],
    },
    {
      headline: "The Networking Connector",
      sharedInterests: ["Startups & Founders", "Renewable Energy"],
      complementaryInterests: ["Investor Relations", "Community Building"],
      compatibility: 84,
      reasons: [
        "Well-positioned to introduce you to climate-tech investors.",
        "Mutual interest in your renewable-energy trend.",
        "Active in your local community network.",
      ],
    },
    {
      headline: "The Study Partner",
      sharedInterests: ["Machine Learning"],
      complementaryInterests: ["Mathematics", "Research Methods"],
      compatibility: 79,
      reasons: [
        "Aligned on your ML certification goal.",
        "Complementary math depth for harder papers.",
        "Same weekly cadence for deep-work sessions.",
      ],
    },
  ].map((m) => ({ ...m, headline: `${m.headline} (${mode})` }));
}

function parseInterests(raw: string | null): string[] {
  if (!raw) return DEFAULT_INTERESTS;
  const list = raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return list.length > 0 ? list : DEFAULT_INTERESTS;
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const mode = url.searchParams.get("mode") || "Networking";
  const interests = parseInterests(url.searchParams.get("interests"));

  let matches: CompatibilityInsight[] = staticFallback(mode);

  try {
    const systemPrompt = `You are an AI matchmaking engine for Eks Connect. Given a relationship mode and a user's interest profile, produce 3 archetypes of people the user should meet for that mode. For each archetype give a headline, shared interests (overlap with the user), complementary interests (what they bring that the user lacks), a 0-100 compatibility score, and 2-3 specific explainable reasons. Reasons must reference concrete signals from the user's interests.`;

    const userMessage = `Relationship mode: "${mode}"\nUser interests: ${interests.join(
      ", "
    )}\n\nReturn a JSON array of exactly 3 objects with this shape: { "headline": string, "sharedInterests": string[], "complementaryInterests": string[], "compatibility": number, "reasons": string[] }. compatibility must be an integer between 0 and 100.`;

    try {
      const result = await chatJSON<CompatibilityInsight[]>(
        systemPrompt,
        userMessage
      );
      if (Array.isArray(result)) {
        const valid = result
          .filter(
            (m) =>
              m &&
              typeof m.headline === "string" &&
              Array.isArray(m.sharedInterests) &&
              Array.isArray(m.complementaryInterests) &&
              typeof m.compatibility === "number" &&
              Array.isArray(m.reasons)
          )
          .slice(0, 3);
        if (valid.length > 0) matches = valid;
      }
    } catch (llmErr) {
      console.error("[api/matches] LLM failed, using fallback:", llmErr);
    }

    const response: MatchesResponse = { matches, mode };
    return Response.json(response);
  } catch (err) {
    console.error("[api/matches] error:", err);
    return Response.json({ matches: staticFallback(mode), mode });
  }
}
