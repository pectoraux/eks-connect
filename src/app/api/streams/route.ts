export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface LiveStream {
  id: string;
  streamer: {
    id: string;
    name: string;
    handle: string;
    avatar: string;
    role: string;
    trustScore: number;
  };
  title: string;
  category: string;
  audience: "public" | "followers" | "friends" | "link" | "group";
  viewerCount: number;
  startedAt: string;
  currentSite: {
    domain: string;
    title: string;
    description: string;
    url: string;
  };
  tabs: { title: string; domain: string; url: string; shared: boolean }[];
  aiSummary: string;
  tags: string[];
  reactions: number;
  isLive: boolean;
}

const STREAMS: LiveStream[] = [
  {
    id: "s1",
    streamer: {
      id: "u2",
      name: "Kwabena Mensah",
      handle: "@kwabs",
      avatar: "K",
      role: "Founder · BuildRight",
      trustScore: 91,
    },
    title: "Finding solar battery suppliers across West Africa",
    category: "Research",
    audience: "public",
    viewerCount: 128,
    startedAt: "23 min ago",
    currentSite: {
      domain: "solarindustryhub.com",
      title: "Solar Battery Manufacturer — PowerCell GH",
      description:
        "Comparing price, warranty, and capacity across 3 suppliers.",
      url: "https://solarindustryhub.com/powercell-gh",
    },
    tabs: [
      {
        title: "PowerCell GH — Products",
        domain: "solarindustryhub.com",
        url: "https://solarindustryhub.com/products",
        shared: true,
      },
      {
        title: "VoltAfrica — Pricing",
        domain: "voltafrica.com",
        url: "https://voltafrica.com/pricing",
        shared: true,
      },
      {
        title: "Research: LiFePO4 lifespan",
        domain: "arxiv.org",
        url: "https://arxiv.org/battery-lifepo4",
        shared: true,
      },
      {
        title: "🔒 Bank dashboard",
        domain: "bank.example.com",
        url: "#",
        shared: false,
      },
    ],
    aiSummary:
      "Kwabena is comparing three solar battery suppliers across price, warranty, and capacity. He's leaning toward LiFePO4 chemistry for longevity and just pulled up an academic paper on lifespan.",
    tags: ["Renewable Energy", "Construction Technology", "Procurement"],
    reactions: 342,
    isLive: true,
  },
  {
    id: "s2",
    streamer: {
      id: "u1",
      name: "Ama Serwaa",
      handle: "@amaserwaa",
      avatar: "A",
      role: "ML Engineer",
      trustScore: 88,
    },
    title: "Building an AI SaaS — RAG pipeline from scratch",
    category: "Coding",
    audience: "public",
    viewerCount: 314,
    startedAt: "1 hr ago",
    currentSite: {
      domain: "github.com",
      title: "ama-serwaa/rag-pipeline — main",
      description: "Reviewing chunking strategy and embedding model choice.",
      url: "https://github.com/ama-serwaa/rag-pipeline",
    },
    tabs: [
      {
        title: "rag-pipeline repo",
        domain: "github.com",
        url: "https://github.com/ama-serwaa/rag-pipeline",
        shared: true,
      },
      {
        title: "Vector DB docs",
        domain: "qdrant.tech",
        url: "https://qdrant.tech/docs",
        shared: true,
      },
      {
        title: "Embedding benchmarks",
        domain: "huggingface.co",
        url: "https://huggingface.co/spaces/mteb",
        shared: true,
      },
    ],
    aiSummary:
      "Ama is implementing a RAG pipeline, currently evaluating embedding models on MTEB and tuning chunk size. She just pushed a commit on hybrid retrieval.",
    tags: ["Machine Learning", "AI Agents", "Open Source"],
    reactions: 891,
    isLive: true,
  },
  {
    id: "s3",
    streamer: {
      id: "u4",
      name: "Daniel Acheampong",
      handle: "@danach",
      avatar: "D",
      role: "Angel Investor",
      trustScore: 95,
    },
    title: "Reviewing 3 climate-tech pitch decks live",
    category: "Investing",
    audience: "followers",
    viewerCount: 76,
    startedAt: "8 min ago",
    currentSite: {
      domain: "docs.google.com",
      title: "ClimateTech Deck — SunStore",
      description: "Live notes on traction, unit economics, and cap table.",
      url: "#",
    },
    tabs: [
      {
        title: "SunStore deck",
        domain: "docs.google.com",
        url: "#",
        shared: true,
      },
      {
        title: "AgriVolt deck",
        domain: "docs.google.com",
        url: "#",
        shared: true,
      },
      {
        title: "🔒 Personal email",
        domain: "mail.google.com",
        url: "#",
        shared: false,
      },
    ],
    aiSummary:
      "Daniel is live-reviewing climate-tech pitch decks, annotating traction slides and questioning CAC payback. Great for founders learning what investors look for.",
    tags: ["Investing", "Startups & Founders", "Climate"],
    reactions: 154,
    isLive: true,
  },
  {
    id: "s4",
    streamer: {
      id: "u7",
      name: "Abena Dapaah",
      handle: "@abena",
      avatar: "A",
      role: "Agri-tech Founder",
      trustScore: 86,
    },
    title: "Designing our startup roadmap for 2026",
    category: "Business",
    audience: "friends",
    viewerCount: 24,
    startedAt: "42 min ago",
    currentSite: {
      domain: "notion.so",
      title: "BuildRight 2026 Roadmap",
      description: "Q1–Q4 milestones, hiring plan, and pilot farms.",
      url: "#",
    },
    tabs: [
      {
        title: "2026 Roadmap",
        domain: "notion.so",
        url: "#",
        shared: true,
      },
      {
        title: "Pilot farm spreadsheet",
        domain: "docs.google.com",
        url: "#",
        shared: true,
      },
    ],
    aiSummary:
      "Abena is structuring her 2026 roadmap — pilot farm expansion, two key hires, and a pre-seed close in Q2. She's seeking a technical co-founder.",
    tags: ["Startups & Founders", "Agriculture Tech", "Planning"],
    reactions: 67,
    isLive: true,
  },
];

export async function GET() {
  try {
    return Response.json({ streams: STREAMS });
  } catch (err) {
    console.error("[api/streams] error:", err);
    return Response.json(
      { error: "Failed to load streams." },
      { status: 500 }
    );
  }
}
