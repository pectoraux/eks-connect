export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type OpportunityType =
  | "Job"
  | "Freelance"
  | "Co-founder"
  | "Investor"
  | "Accelerator"
  | "Hackathon"
  | "Conference"
  | "Scholarship"
  | "Open-source"
  | "Volunteer"
  | "Competition";

interface Opportunity {
  id: string;
  type: OpportunityType;
  title: string;
  org: string;
  location: string;
  remote: boolean;
  description: string;
  matchScore: number;
  reasons: string[];
  tags: string[];
  postedAt: string;
  deadline?: string;
  compensation?: string;
}

const OPPORTUNITIES: Opportunity[] = [
  {
    id: "o1",
    type: "Co-founder",
    title: "Technical Co-founder wanted — Agri-tech (IoT + solar)",
    org: "BuildRight / Abena Dapaah",
    location: "Kumasi, Ghana (hybrid)",
    remote: true,
    description:
      "Seeking a full-stack ML engineer to co-found an agri-tech venture building solar-powered cold storage for smallholder farms. Pre-seed ready.",
    matchScore: 96,
    reasons: [
      "Matches your top interest cluster: AI + Renewable Energy + Agriculture.",
      "Your RAG & ML skills directly fit their roadmap.",
      "Posted by someone in your network with 86 compatibility.",
    ],
    tags: ["Co-founder", "AI", "IoT", "Climate"],
    postedAt: "2 days ago",
    deadline: "Rolling — apply soon",
    compensation: "Equity-heavy + small stipend",
  },
  {
    id: "o2",
    type: "Job",
    title: "Senior ML Engineer — Retrieval & Inference",
    org: "Meltwater Eng",
    location: "Accra, Ghana",
    remote: true,
    description:
      "Own retrieval pipelines and on-device inference for a large-scale media intelligence platform. Mentoring junior engineers.",
    matchScore: 92,
    reasons: [
      "Your deep ML + open-source reading maps to the stack.",
      "Same city as you — strong local-network signal.",
      "Posted by Ama Serwaa, a 94-compatibility match.",
    ],
    tags: ["ML", "Retrieval", "Mentorship"],
    postedAt: "5 days ago",
    deadline: "Closes in 9 days",
    compensation: "$$$ — senior band",
  },
  {
    id: "o3",
    type: "Investor",
    title: "Pre-seed check for AI infrastructure (Africa focus)",
    org: "Daniel Acheampong — Angel",
    location: "Remote",
    remote: true,
    description:
      "Angel investor writing $25k–$100k checks into AI infra and climate-tech pre-seed rounds across Africa. Intro-friendly.",
    matchScore: 88,
    reasons: [
      "Your founder-mode + AI infra reading fits his thesis.",
      "He's actively viewing pitch decks this week.",
      "Strong mutual-interest overlap (Investing + Startups + Climate).",
    ],
    tags: ["Funding", "AI Infra", "Climate"],
    postedAt: "1 week ago",
    compensation: "$25k–$100k",
  },
  {
    id: "o4",
    type: "Hackathon",
    title: "DevFest Africa — AI Agents Track (speaker + builder)",
    org: "GDG Africa / Noah Bennett",
    location: "Nairobi, Kenya (+ remote)",
    remote: true,
    description:
      "Submit a talk or build an AI-agent project for the DevFest AI Agents track. Speakers get travel sponsored.",
    matchScore: 84,
    reasons: [
      "Your AI-agents reading trend is rising fast (+142%).",
      "Organizer Noah is in your discovery network.",
      "Great visibility for your open-source work.",
    ],
    tags: ["AI Agents", "Speaking", "Community"],
    postedAt: "3 days ago",
    deadline: "Submissions close in 18 days",
    compensation: "Travel + prize pool",
  },
  {
    id: "o5",
    type: "Open-source",
    title: "Maintainer wanted — Embedded ML runtime (Rust)",
    org: "OpenEdgeML Foundation",
    location: "Remote",
    remote: true,
    description:
      "Co-maintain a fast-growing Rust embedded ML runtime. Triage issues, review PRs, and shape the v2 API.",
    matchScore: 81,
    reasons: [
      "Your Open Source interest is rising and your ML depth is a fit.",
      "Low time commitment, high portfolio signal.",
      "Active community includes two of your matches.",
    ],
    tags: ["Open Source", "Rust", "ML"],
    postedAt: "6 days ago",
    compensation: "Stipend + travel to OSS summit",
  },
  {
    id: "o6",
    type: "Accelerator",
    title: "Climate-KIC Accelerator — Cohort 12 (Africa)",
    org: "Climate-KIC",
    location: "Hybrid (Lagos / Cape Town / Remote)",
    remote: true,
    description:
      "12-week equity-free accelerator for early-stage climate founders. Mentorship, pilot intros, and demo day.",
    matchScore: 77,
    reasons: [
      "Directly aligned with your Renewable Energy + Construction Technology cluster.",
      "Cohort includes three founders in your discovery network.",
      "Application window closes soon — high urgency.",
    ],
    tags: ["Climate", "Accelerator", "Mentorship"],
    postedAt: "4 days ago",
    deadline: "Closes in 12 days",
    compensation: "Equity-free + $15k grant",
  },
];

export async function GET() {
  try {
    return Response.json({ opportunities: OPPORTUNITIES });
  } catch (err) {
    console.error("[api/opportunities] error:", err);
    return Response.json(
      { error: "Failed to load opportunities." },
      { status: 500 }
    );
  }
}
