// Local interest-graph builder — pure TS, runs in the extension service worker.
// Builds an evolving profile from page visits, WITHOUT storing raw history.

export interface InterestNode {
  name: string;
  level: number; // 0..5 stars
  weight: number; // 0..1 share of attention
  trend: "rising" | "stable" | "falling";
  category: string;
  totalSeconds: number;
  visits: number;
  lastSeen: number; // timestamp
  recentSeconds: number; // last 7 days
}

export interface PageVisit {
  url: string;
  domain: string;
  title: string;
  topic: string;
  category: string;
  seconds: number;
  timestamp: number;
  sensitivity: "safe" | "sensitive" | "private";
}

// Topic keyword → interest category mapping (lightweight, local)
const TOPIC_KEYWORDS: { keywords: string[]; interest: string; category: string }[] = [
  { keywords: ["ai", "artificial intelligence", "machine learning", "ml", "llm", "neural", "gpt", "transformer", "rag", "embedding", "vector"], interest: "Artificial Intelligence", category: "technology" },
  { keywords: ["startup", "founder", "yc", "y combinator", "venture", "saas", " entrepreneurship", "bootstrapped"], interest: "Startups & Founders", category: "career" },
  { keywords: ["construction", "concrete", "cement", "building material", "contractor", "civil"], interest: "Construction Technology", category: "career" },
  { keywords: ["finance", "investing", "stock", "equity", "portfolio", "cap table", "funding", "angel", "vc"], interest: "Finance & Investing", category: "finance" },
  { keywords: ["solar", "battery", "renewable", "energy", "wind", "lifepo4", "inverter"], interest: "Renewable Energy", category: "career" },
  { keywords: ["agriculture", "farming", "agri-tech", "agritech", "crop", "irrigation", "smallholder"], interest: "Agriculture Tech", category: "career" },
  { keywords: ["design", "ux", "ui", "figma", "design system", "typography", "accessibility"], interest: "Design Systems", category: "creative" },
  { keywords: ["react", "nextjs", "next.js", "typescript", "javascript", "node", "bun", "tailwind"], interest: "Web Development", category: "technology" },
  { keywords: ["open source", "github", "oss", "contribution"], interest: "Open Source", category: "technology" },
  { keywords: ["book", "reading", "novel", "author"], interest: "Books", category: "learning" },
  { keywords: ["travel", "flight", "hotel", "vacation", "trip"], interest: "Travel", category: "lifestyle" },
  { keywords: ["game", "gaming", "gamer", "esports"], interest: "Gaming", category: "lifestyle" },
  { keywords: ["movie", "film", "cinema", "netflix"], interest: "Movies", category: "lifestyle" },
  { keywords: ["politics", "election", "government", "policy"], interest: "Politics", category: "other" },
];

/** Detect the most likely interest from a page title + domain. */
export function detectInterest(title: string, domain: string): { interest: string; category: string; topic: string } | null {
  const text = `${title} ${domain}`.toLowerCase();
  for (const { keywords, interest, category } of TOPIC_KEYWORDS) {
    if (keywords.some((k) => text.includes(k))) {
      return { interest, category, topic: title.slice(0, 60) };
    }
  }
  return null;
}

/**
 * Add a page visit to the interest graph. Mutates the graph in place.
 * Returns the updated graph. Does NOT store the raw URL — only the derived interest.
 */
export function addVisitToGraph(
  graph: Record<string, InterestNode>,
  visit: PageVisit
): Record<string, InterestNode> {
  // Never add private/sensitive visits to the graph
  if (visit.sensitivity !== "safe") return graph;

  const detected = detectInterest(visit.title, visit.domain);
  if (!detected) return graph;

  const key = detected.interest;
  const existing = graph[key];
  const now = Date.now();
  const isRecent = now - visit.timestamp < 7 * 24 * 60 * 60 * 1000;

  if (existing) {
    const updated: InterestNode = {
      ...existing,
      totalSeconds: existing.totalSeconds + visit.seconds,
      visits: existing.visits + 1,
      lastSeen: now,
      recentSeconds: existing.recentSeconds + (isRecent ? visit.seconds : 0),
      // Level rises with accumulated reading time: 5m=1★, 30m=2★, 2h=3★, 8h=4★, 20h=5★
      level: Math.min(5, Math.floor((existing.totalSeconds + visit.seconds) / (20 * 60))),
    };
    graph[key] = updated;
  } else {
    graph[key] = {
      name: key,
      level: Math.max(1, Math.floor(visit.seconds / (20 * 60))),
      weight: 0,
      trend: "rising",
      category: detected.category,
      totalSeconds: visit.seconds,
      visits: 1,
      lastSeen: now,
      recentSeconds: isRecent ? visit.seconds : 0,
    };
  }
  return recomputeWeights(graph);
}

/** Recompute the weight (share of attention) for each interest. */
export function recomputeWeights(graph: Record<string, InterestNode>): Record<string, InterestNode> {
  const total = Object.values(graph).reduce((sum, n) => sum + n.recentSeconds, 0);
  if (total === 0) return graph;
  for (const key of Object.keys(graph)) {
    graph[key].weight = graph[key].recentSeconds / total;
  }
  return graph;
}

/** Compute trend by comparing recent vs. older activity. */
export function computeTrends(graph: Record<string, InterestNode>): Record<string, InterestNode> {
  for (const key of Object.keys(graph)) {
    const node = graph[key];
    const olderSeconds = node.totalSeconds - node.recentSeconds;
    if (node.recentSeconds > olderSeconds * 1.3) node.trend = "rising";
    else if (node.recentSeconds < olderSeconds * 0.5) node.trend = "falling";
    else node.trend = "stable";
  }
  return graph;
}

/** Get the top N interests by weight. */
export function topInterests(graph: Record<string, InterestNode>, n: number = 6): InterestNode[] {
  return Object.values(graph)
    .sort((a, b) => b.weight - a.weight)
    .slice(0, n);
}

/** Export an anonymized embedding (interest names + levels only — no URLs, no titles). */
export function exportEmbedding(graph: Record<string, InterestNode>): { name: string; level: number; weight: number }[] {
  return Object.values(graph).map((n) => ({
    name: n.name,
    level: n.level,
    weight: Math.round(n.weight * 1000) / 1000,
  }));
}
