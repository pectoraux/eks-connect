import { chatJSON } from "@/lib/ai";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface EmergingInterest {
  name: string;
  why: string;
}

interface InsightResponse {
  weeklyRecap: string;
  emergingInterests: EmergingInterest[];
  suggestedSkill: { name: string; why: string };
  suggestedCommunities: string[];
}

const DEFAULT_INTERESTS = [
  "Artificial Intelligence",
  "Startups & Founders",
  "Machine Learning",
  "Renewable Energy",
  "Construction Technology",
  "Design Systems",
];

const STATIC_FALLBACK: InsightResponse = {
  weeklyRecap:
    "This week your attention tilted further toward AI and startups, with Machine Learning holding steady as your strongest technical thread. Renewable Energy continued its multi-week rise, suggesting a real shift toward climate-adjacent building.",
  emergingInterests: [
    {
      name: "AI Agents",
      why: "Reading time on agent frameworks is up sharply and overlaps with your ML stack.",
    },
    {
      name: "Climate-tech procurement",
      why: "Cross-pollination between your Renewable Energy and Construction Technology trends.",
    },
    {
      name: "Design tokens",
      why: "A natural extension of your Design Systems interest into tooling.",
    },
  ],
  suggestedSkill: {
    name: "Retrieval-augmented generation (RAG) evaluation",
    why: "Bridges your ML depth with your startup-building goals and is in high demand right now.",
  },
  suggestedCommunities: [
    "AI Builders Africa",
    "Climate Tech Founders Circle",
    "RAG Practitioners Slack",
  ],
};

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
  const interests = parseInterests(url.searchParams.get("interests"));

  let insight: InsightResponse = STATIC_FALLBACK;

  try {
    const systemPrompt =
      "You are the insights engine for Eks Connect. Given a user's current interest profile, produce a concise weekly recap and forward-looking suggestions. Be specific and reference the user's actual interests. No markdown.";

    const userMessage = `User interests (ranked): ${interests.join(
      ", "
    )}\n\nReturn a JSON object with this exact shape: { "weeklyRecap": string (1 short paragraph), "emergingInterests": [{ "name": string, "why": string }] (exactly 3), "suggestedSkill": { "name": string, "why": string }, "suggestedCommunities": string[] (3-5 community names) }.`;

    try {
      const result = await chatJSON<InsightResponse>(systemPrompt, userMessage);
      if (
        result &&
        typeof result.weeklyRecap === "string" &&
        Array.isArray(result.emergingInterests) &&
        result.suggestedSkill &&
        typeof result.suggestedSkill.name === "string"
      ) {
        insight = result;
      }
    } catch (llmErr) {
      console.error("[api/insights] LLM failed, using fallback:", llmErr);
    }

    return Response.json(insight);
  } catch (err) {
    console.error("[api/insights] error:", err);
    return Response.json(STATIC_FALLBACK);
  }
}
