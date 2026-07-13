"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  ResponsiveContainer,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  Cell,
} from "recharts";
import { INTEREST_GRAPH, EMERGING_INTERESTS, PEOPLE } from "@/lib/seed-data";
import { SectionHeader } from "@/components/shared";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppStore } from "@/lib/store";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  BarChart3,
  TrendingUp,
  Brain,
  Compass,
  Users,
  BookOpen,
  Sparkles,
  RefreshCw,
  Target,
  Lightbulb,
} from "lucide-react";

interface InsightData {
  weeklyRecap: string;
  emergingInterests: { name: string; why: string }[];
  suggestedSkill: { name: string; why: string };
  suggestedCommunities: string[];
}

export function InsightsView() {
  const [insight, setInsight] = React.useState<InsightData | null>(null);
  const [loading, setLoading] = React.useState(true);

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(
        "/api/insights?interests=" +
          encodeURIComponent(INTEREST_GRAPH.slice(0, 6).map((i) => i.name).join(","))
      );
      const data = await res.json();
      setInsight(data);
    } catch {
      setInsight({
        weeklyRecap:
          "This week your attention shifted toward AI agents and renewable-energy procurement, with a sharp rise in construction-tech research. Your reading depth on vector databases suggests you're preparing to ship a retrieval feature.",
        emergingInterests: [
          { name: "AI Agents", why: "Up 142% — driven by 3 arxiv papers and a YC lecture." },
          { name: "Solar Battery Storage", why: "Up 96% — tied to your construction procurement research." },
        ],
        suggestedSkill: {
          name: "Hybrid retrieval (BM25 + dense)",
          why: "Your RAG reading trend suggests this is the natural next step.",
        },
        suggestedCommunities: ["AI Builders Africa", "Climate Tech Founders", "RAG Practitioners"],
      });
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const radarData = INTEREST_GRAPH.slice(0, 8).map((i) => ({
    interest: i.name.length > 14 ? i.name.slice(0, 12) + "…" : i.name,
    level: i.level,
    weight: Math.round(i.weight * 100),
  }));

  const trendData = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day, i) => ({
    day,
    ai: 40 + i * 8 + Math.floor(Math.random() * 10),
    energy: 20 + (i % 3) * 12 + Math.floor(Math.random() * 8),
    construction: 10 + (i % 2) * 18 + Math.floor(Math.random() * 6),
  }));

  const attentionData = INTEREST_GRAPH.slice(0, 6).map((i) => ({
    name: i.name.length > 12 ? i.name.slice(0, 10) + "…" : i.name,
    hours: Math.round(i.weight * 14),
    color: i.trend === "rising" ? "#10b981" : i.trend === "falling" ? "#f43f5e" : "#f59e0b",
  }));

  return (
    <div className="space-y-6">
      <SectionHeader
        title="AI insights"
        subtitle="Your interest evolution, explained."
        icon={<BarChart3 className="w-4 h-4" />}
        action={
          <Button variant="outline" size="sm" onClick={load} disabled={loading} className="gap-1.5">
            <RefreshCw className={cn("w-3.5 h-3.5", loading && "animate-spin")} /> Refresh
          </Button>
        }
      />

      {/* Weekly recap */}
      <Card className="border-border/50 bg-gradient-to-br from-card/60 to-primary/5 p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">Weekly recap</p>
            {loading ? (
              <div className="mt-2 space-y-2">
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-4/5" />
                <Skeleton className="h-3 w-3/5" />
              </div>
            ) : (
              <p className="mt-1.5 text-sm leading-relaxed text-foreground/80">
                {insight?.weeklyRecap}
              </p>
            )}
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Interest radar */}
        <Card className="border-border/50 bg-card/40 p-5">
          <SectionHeader
            title="Interest distribution"
            subtitle="Where your attention concentrates"
            icon={<Brain className="w-4 h-4" />}
          />
          <ResponsiveContainer width="100%" height={260}>
            <RadarChart data={radarData} outerRadius="75%">
              <PolarGrid stroke="oklch(from var(--muted-foreground) l c h / 0.2)" />
              <PolarAngleAxis dataKey="interest" tick={{ fill: "var(--muted-foreground)", fontSize: 10 }} />
              <PolarRadiusAxis domain={[0, 5]} tick={{ fill: "var(--muted-foreground)", fontSize: 9 }} stroke="none" />
              <Radar name="Level" dataKey="level" stroke="#10b981" fill="#10b981" fillOpacity={0.3} />
              <Tooltip
                contentStyle={{
                  background: "var(--popover)",
                  border: "1px solid var(--border)",
                  borderRadius: 8,
                  fontSize: 12,
                }}
              />
            </RadarChart>
          </ResponsiveContainer>
        </Card>

        {/* Attention bar */}
        <Card className="border-border/50 bg-card/40 p-5">
          <SectionHeader
            title="Attention hours"
            subtitle="This week, by interest"
            icon={<BarChart3 className="w-4 h-4" />}
          />
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={attentionData} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(from var(--muted-foreground) l c h / 0.12)" horizontal={false} />
              <XAxis type="number" tick={{ fill: "var(--muted-foreground)", fontSize: 10 }} stroke="none" />
              <YAxis type="category" dataKey="name" tick={{ fill: "var(--muted-foreground)", fontSize: 10 }} stroke="none" width={70} />
              <Tooltip
                contentStyle={{
                  background: "var(--popover)",
                  border: "1px solid var(--border)",
                  borderRadius: 8,
                  fontSize: 12,
                }}
              />
              <Bar dataKey="hours" radius={[0, 6, 6, 0]}>
                {attentionData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Trend over week */}
      <Card className="border-border/50 bg-card/40 p-5">
        <SectionHeader
          title="Engagement trend"
          subtitle="Daily depth across your top 3 clusters"
          icon={<TrendingUp className="w-4 h-4" />}
        />
        <ResponsiveContainer width="100%" height={240}>
          <AreaChart data={trendData} margin={{ left: -16 }}>
            <defs>
              <linearGradient id="gAi" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gEnergy" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gCon" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="oklch(from var(--muted-foreground) l c h / 0.12)" />
            <XAxis dataKey="day" tick={{ fill: "var(--muted-foreground)", fontSize: 10 }} stroke="none" />
            <YAxis tick={{ fill: "var(--muted-foreground)", fontSize: 10 }} stroke="none" />
            <Tooltip
              contentStyle={{
                background: "var(--popover)",
                border: "1px solid var(--border)",
                borderRadius: 8,
                fontSize: 12,
              }}
            />
            <Area type="monotone" dataKey="ai" stroke="#10b981" strokeWidth={2} fill="url(#gAi)" name="AI" />
            <Area type="monotone" dataKey="energy" stroke="#f59e0b" strokeWidth={2} fill="url(#gEnergy)" name="Energy" />
            <Area type="monotone" dataKey="construction" stroke="#8b5cf6" strokeWidth={2} fill="url(#gCon)" name="Construction" />
          </AreaChart>
        </ResponsiveContainer>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Emerging */}
        <Card className="border-border/50 bg-card/40 p-5">
          <SectionHeader title="Emerging" subtitle="Rising fast" icon={<TrendingUp className="w-4 h-4" />} />
          <div className="space-y-2.5">
            {(insight?.emergingInterests ?? EMERGING_INTERESTS.map((e) => ({ name: e.name, why: `Up ${e.growth}% — related to ${e.relatedTo}.` }))).map((e) => (
              <div key={e.name} className="rounded-lg border border-border/50 bg-card/30 p-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">{e.name}</p>
                  <Badge className="gap-1 bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/20">
                    <TrendingUp className="w-3 h-3" /> Rising
                  </Badge>
                </div>
                <p className="mt-1 text-[11px] text-muted-foreground">{e.why}</p>
              </div>
            ))}
          </div>
        </Card>

        {/* Suggested skill */}
        <Card className="border-border/50 bg-card/40 p-5">
          <SectionHeader title="Suggested skill" subtitle="Your natural next step" icon={<Target className="w-4 h-4" />} />
          {loading ? (
            <Skeleton className="h-20" />
          ) : (
            <div className="rounded-lg border border-primary/20 bg-primary/5 p-3">
              <p className="text-sm font-semibold text-primary">{insight?.suggestedSkill.name}</p>
              <p className="mt-1 text-[11px] text-muted-foreground">{insight?.suggestedSkill.why}</p>
              <Button
                size="sm"
                variant="outline"
                className="mt-2 h-7 gap-1 text-[11px]"
                onClick={() => {
                  const skill = insight?.suggestedSkill.name ?? "learning";
                  window.open(
                    `https://www.google.com/search?q=${encodeURIComponent(skill + " tutorial course resources")}`,
                    "_blank",
                    "noopener,noreferrer"
                  );
                  toast.success(`Searching resources for “${skill}”`);
                }}
              >
                <BookOpen className="w-3 h-3" /> Find resources
              </Button>
            </div>
          )}
        </Card>

        {/* Suggested communities */}
        <Card className="border-border/50 bg-card/40 p-5">
          <SectionHeader title="Communities" subtitle="Where you'd fit" icon={<Users className="w-4 h-4" />} />
          {loading ? (
            <div className="space-y-2">
              <Skeleton className="h-8" />
              <Skeleton className="h-8" />
              <Skeleton className="h-8" />
            </div>
          ) : (
            <div className="space-y-2">
              {(insight?.suggestedCommunities ?? []).map((c) => (
                <CommunityRow key={c} name={c} />
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Community overlap */}
      <Card className="border-border/50 bg-card/40 p-5">
        <SectionHeader
          title="Community overlap"
          subtitle="People in your network who share each interest"
          icon={<Compass className="w-4 h-4" />}
        />
        <div className="grid gap-2 sm:grid-cols-2">
          {INTEREST_GRAPH.filter((i) => i.level >= 4).map((i) => {
            const count = PEOPLE.filter((p) =>
              p.sharedInterests.some((s) => s.toLowerCase().includes(i.name.toLowerCase().split(" ")[0]))
            ).length;
            return (
              <div key={i.id} className="flex items-center gap-3 rounded-lg border border-border/50 bg-card/30 p-2.5">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{i.name}</p>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(count * 20, 100)}%` }} />
                  </div>
                </div>
                <span className="text-xs font-semibold tabular-nums text-muted-foreground">{count}</span>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Career trajectory */}
      <Card className="border-border/50 bg-card/40 p-5">
        <SectionHeader
          title="Career trajectory"
          subtitle="Where your graph is pointing"
          icon={<Lightbulb className="w-4 h-4" />}
        />
        <div className="flex flex-wrap items-center gap-2 text-sm">
          {["Software Engineer", "→", "ML Engineer", "→", "AI Founder", "→", "???"].map((step, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.08 }}
              className={
                step === "→"
                  ? "text-muted-foreground"
                  : step === "???"
                  ? "rounded-lg border border-dashed border-primary/40 bg-primary/5 px-3 py-1.5 text-xs font-semibold text-primary"
                  : "rounded-lg border border-border/50 bg-card/30 px-3 py-1.5 text-xs font-medium"
              }
            >
              {step}
            </motion.div>
          ))}
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Your rising interest in startups + AI infra + climate suggests founder-mode is the natural
          next chapter. Eks is already surfacing co-founder and investor matches.
        </p>
      </Card>
    </div>
  );
}

/** A single suggested community row with reactive join state. */
function CommunityRow({ name }: { name: string }) {
  const joined = useAppStore((s) => s.joinedCommunities.includes(name));
  const toggleCommunity = useAppStore((s) => s.toggleCommunity);
  return (
    <div className="flex items-center gap-2 rounded-lg border border-border/50 bg-card/30 p-2.5">
      <div className="flex h-7 w-7 items-center justify-center rounded-md bg-violet-500/15 text-violet-400">
        <Users className="w-3.5 h-3.5" />
      </div>
      <span className="flex-1 text-xs font-medium">{name}</span>
      {joined && (
        <Badge className="gap-1 bg-violet-500/15 text-violet-400 hover:bg-violet-500/20 text-[9px]">
          Joined
        </Badge>
      )}
      <Button
        size="sm"
        variant={joined ? "outline" : "ghost"}
        className="h-6 gap-1 text-[10px]"
        onClick={() => {
          toggleCommunity(name);
          toast.success(joined ? `Left ${name}` : `Joined ${name}`);
        }}
      >
        {joined ? "Leave" : "Join"}
      </Button>
    </div>
  );
}
