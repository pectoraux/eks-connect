"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { OPPORTUNITIES } from "@/lib/seed-data";
import { SectionHeader } from "@/components/shared";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import {
  Briefcase,
  Sparkles,
  MapPin,
  Clock,
  DollarSign,
  ExternalLink,
  Target,
  Users,
  Rocket,
  TrendingUp,
  Filter,
  Check,
  Heart,
} from "lucide-react";

const TYPE_META: Record<string, { icon: any; color: string }> = {
  Job: { icon: Briefcase, color: "bg-sky-500/15 text-sky-400" },
  Freelance: { icon: Briefcase, color: "bg-violet-500/15 text-violet-400" },
  "Co-founder": { icon: Rocket, color: "bg-emerald-500/15 text-emerald-400" },
  Investor: { icon: DollarSign, color: "bg-amber-500/15 text-amber-400" },
  Accelerator: { icon: Rocket, color: "bg-rose-500/15 text-rose-400" },
  Hackathon: { icon: Target, color: "bg-emerald-500/15 text-emerald-400" },
  Conference: { icon: Users, color: "bg-sky-500/15 text-sky-400" },
  Scholarship: { icon: Sparkles, color: "bg-amber-500/15 text-amber-400" },
  "Open-source": { icon: Target, color: "bg-violet-500/15 text-violet-400" },
  Volunteer: { icon: Heart, color: "bg-rose-500/15 text-rose-400" },
  Competition: { icon: Target, color: "bg-emerald-500/15 text-emerald-400" },
};

export function OpportunitiesView() {
  const [filter, setFilter] = React.useState("All");
  const [applied, setApplied] = React.useState<Set<string>>(new Set());

  const types = ["All", ...Array.from(new Set(OPPORTUNITIES.map((o) => o.type)))];
  const filtered = filter === "All" ? OPPORTUNITIES : OPPORTUNITIES.filter((o) => o.type === filter);
  const sorted = [...filtered].sort((a, b) => b.matchScore - a.matchScore);

  const avgMatch = Math.round(OPPORTUNITIES.reduce((a, o) => a + o.matchScore, 0) / OPPORTUNITIES.length);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Opportunity engine"
        subtitle="Ranked by your evolving interest profile — not a job board."
        icon={<Briefcase className="w-4 h-4" />}
        action={
          <div className="flex items-center gap-2 rounded-lg border border-primary/30 bg-primary/5 px-3 py-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-primary" />
            <span className="text-xs font-medium">Avg match {avgMatch}%</span>
          </div>
        }
      />

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Filter className="w-3.5 h-3.5" />
        </span>
        {types.map((t) => (
          <button
            key={t}
            onClick={() => setFilter(t)}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-medium transition-all",
              filter === t
                ? "border-primary bg-primary/15 text-primary"
                : "border-border/60 bg-card/40 text-muted-foreground hover:text-foreground"
            )}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Opportunity cards */}
      <div className="grid gap-4 lg:grid-cols-2">
        {sorted.map((o, i) => {
          const meta = TYPE_META[o.type] ?? TYPE_META.Job;
          const Icon = meta.icon;
          const isApplied = applied.has(o.id);
          return (
            <motion.div
              key={o.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card className="flex h-full flex-col border-border/50 bg-card/40 p-5">
                <div className="flex items-start gap-3">
                  <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-lg", meta.color)}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Badge variant="outline" className="text-[10px]">{o.type}</Badge>
                        <h3 className="mt-1 text-sm font-semibold leading-snug">{o.title}</h3>
                        <p className="text-[11px] text-muted-foreground">{o.org}</p>
                      </div>
                      <MatchScore value={o.matchScore} />
                    </div>
                  </div>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{o.description}</p>

                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {o.location}</span>
                  {o.remote && (
                    <Badge variant="outline" className="h-4 gap-0.5 px-1 text-[9px] text-emerald-400 border-emerald-500/30">Remote OK</Badge>
                  )}
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {o.postedAt}</span>
                  {o.deadline && <span className="flex items-center gap-1 text-amber-400"><Clock className="w-3 h-3" /> {o.deadline}</span>}
                  {o.compensation && <span className="flex items-center gap-1"><DollarSign className="w-3 h-3" /> {o.compensation}</span>}
                </div>

                {/* AI reasons */}
                <div className="mt-3 rounded-lg border border-primary/20 bg-primary/5 p-3">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold text-primary">
                    <Sparkles className="w-3 h-3" /> Why this matches you
                  </p>
                  <ul className="mt-1.5 space-y-1">
                    {o.reasons.map((r, j) => (
                      <li key={j} className="flex items-start gap-1.5 text-[11px] text-foreground/80">
                        <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-primary" />
                        {r}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-3 flex flex-wrap gap-1">
                  {o.tags.map((t) => (
                    <Badge key={t} variant="outline" className="text-[9px]">{t}</Badge>
                  ))}
                </div>

                <div className="mt-auto flex gap-2 pt-4">
                  <Button
                    variant={isApplied ? "default" : "outline"}
                    className="flex-1 gap-1.5"
                    onClick={() => setApplied((s) => new Set(s).add(o.id))}
                    disabled={isApplied}
                  >
                    {isApplied ? (
                      <><Check className="w-4 h-4" /> Applied</>
                    ) : (
                      <><ExternalLink className="w-4 h-4" /> Apply / Intro</>
                    )}
                  </Button>
                  <Button variant="ghost" size="icon" className="border border-border/60">
                    <Sparkles className="w-4 h-4" />
                  </Button>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

function MatchScore({ value }: { value: number }) {
  const color = value >= 90 ? "text-emerald-400" : value >= 80 ? "text-amber-400" : "text-sky-400";
  return (
    <div className="flex flex-col items-center">
      <div className="relative flex h-12 w-12 items-center justify-center">
        <svg width="48" height="48" className="-rotate-90">
          <circle cx="24" cy="24" r="20" fill="none" stroke="oklch(from var(--muted-foreground) l c h / 0.15)" strokeWidth="4" />
          <circle
            cx="24"
            cy="24"
            r="20"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={2 * Math.PI * 20}
            strokeDashoffset={2 * Math.PI * 20 - (value / 100) * 2 * Math.PI * 20}
            className={color}
          />
        </svg>
        <span className={cn("absolute text-xs font-bold tabular-nums", color)}>{value}</span>
      </div>
      <span className="text-[9px] text-muted-foreground">match</span>
    </div>
  );
}
