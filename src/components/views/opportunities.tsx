"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { OPPORTUNITIES, PEOPLE } from "@/lib/seed-data";
import { useAppStore } from "@/lib/store";
import { SectionHeader } from "@/components/shared";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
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
  Plus,
  X,
  Inbox,
  Trash2,
  MessageCircle,
  Bot,
} from "lucide-react";
import type { Opportunity } from "@/lib/types";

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

const OPP_TYPES = [
  "Job", "Freelance", "Co-founder", "Investor", "Accelerator",
  "Hackathon", "Conference", "Scholarship", "Open-source", "Volunteer", "Competition",
];

// Simulated applicants for posted opportunities
function getApplicants(oppId: string) {
  // Deterministic-ish: pick 2-3 people from the seed data
  const picks = PEOPLE.slice(0, 3).map((p, i) => ({
    ...p,
    appliedAt: `${i + 1} day${i > 0 ? "s" : ""} ago`,
    note: [
      "My interest graph matches this strongly — I've been deep in this space for months.",
      "I'd love to learn more. My recent activity aligns with what you're building.",
      "Excited about this. Happy to share my portfolio and recent projects.",
    ][i],
  }));
  return picks;
}

export function OpportunitiesView() {
  const [filter, setFilter] = React.useState("All");
  const [applied, setApplied] = React.useState<Set<string>>(new Set());
  const [posting, setPosting] = React.useState(false);
  const [viewingApplicants, setViewingApplicants] = React.useState<Opportunity | null>(null);
  const postedOpportunities = useAppStore((s) => s.postedOpportunities);

  const allOpps = [...postedOpportunities, ...OPPORTUNITIES];
  const types = ["All", ...Array.from(new Set(allOpps.map((o) => o.type)))];
  const filtered = filter === "All" ? allOpps : allOpps.filter((o) => o.type === filter);
  const sorted = [...filtered].sort((a, b) => b.matchScore - a.matchScore);

  const avgMatch = Math.round(OPPORTUNITIES.reduce((a, o) => a + o.matchScore, 0) / OPPORTUNITIES.length);
  const myPostedCount = postedOpportunities.length;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Opportunity engine"
        subtitle="AI-sourced from the web + shared by your network. Post your own to receive applicants."
        icon={<Briefcase className="w-4 h-4" />}
        action={
          <div className="flex items-center gap-2">
            {myPostedCount > 0 && (
              <Badge variant="outline" className="gap-1 border-primary/30 text-primary">
                <Inbox className="w-3 h-3" /> {myPostedCount} posted
              </Badge>
            )}
            <div className="hidden items-center gap-2 rounded-lg border border-primary/30 bg-primary/5 px-3 py-1.5 sm:flex">
              <TrendingUp className="w-3.5 h-3.5 text-primary" />
              <span className="text-xs font-medium">Avg match {avgMatch}%</span>
            </div>
            <Button onClick={() => setPosting(true)} className="gap-1.5">
              <Plus className="w-4 h-4" /> Post
            </Button>
          </div>
        }
      />

      {/* AI-sourced explainer */}
      <Card className="border-primary/20 bg-primary/5 p-4">
        <div className="flex items-start gap-3">
          <Bot className="mt-0.5 w-4 h-4 shrink-0 text-primary" />
          <div>
            <p className="text-xs font-semibold text-primary">How opportunities reach you</p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              Eks continuously crawls the web — job boards, accelerator programs, hackathons, founder
              communities — and ranks results against your interest graph. You can also{" "}
              <button onClick={() => setPosting(true)} className="font-semibold text-primary underline underline-offset-2">
                post your own opportunity
              </button>{" "}
              (a role, an investment thesis, a gig) and receive applicants from the network.
            </p>
          </div>
        </div>
      </Card>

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
          const isMine = postedOpportunities.some((p) => p.id === o.id);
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
                        <div className="flex items-center gap-1.5">
                          <Badge variant="outline" className="text-[10px]">{o.type}</Badge>
                          {isMine && (
                            <Badge className="gap-1 bg-primary/15 text-primary text-[9px] hover:bg-primary/20">
                              <Sparkles className="w-2.5 h-2.5" /> Your post
                            </Badge>
                          )}
                        </div>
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
                    <Sparkles className="w-3 h-3" /> {isMine ? "Why members are applying" : "Why this matches you"}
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
                  {isMine ? (
                    <>
                      <Button
                        variant="outline"
                        className="flex-1 gap-1.5"
                        onClick={() => setViewingApplicants(o)}
                      >
                        <Inbox className="w-4 h-4" /> View applicants
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="border border-border/60 text-muted-foreground hover:text-rose-400"
                        onClick={() => {
                          useAppStore.getState().deleteOpportunity(o.id);
                          toast.success("Opportunity deleted");
                        }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button
                        variant={isApplied ? "default" : "outline"}
                        className="flex-1 gap-1.5"
                        onClick={() => {
                          setApplied((s) => new Set(s).add(o.id));
                          toast.success("Applied! The poster will see your interest graph.");
                        }}
                        disabled={isApplied}
                      >
                        {isApplied ? (
                          <><Check className="w-4 h-4" /> Applied</>
                        ) : (
                          <><ExternalLink className="w-4 h-4" /> Apply / Intro</>
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="border border-border/60"
                        onClick={() => useAppStore.getState().openDM("u1")}
                        title="Ask the AI coach about this"
                      >
                        <Sparkles className="w-4 h-4" />
                      </Button>
                    </>
                  )}
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Post dialog */}
      <AnimatePresence>
        {posting && <PostOpportunityDialog onClose={() => setPosting(false)} />}
      </AnimatePresence>

      {/* Applicants dialog */}
      <AnimatePresence>
        {viewingApplicants && (
          <ApplicantsDialog
            opportunity={viewingApplicants}
            onClose={() => setViewingApplicants(null)}
          />
        )}
      </AnimatePresence>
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

function PostOpportunityDialog({ onClose }: { onClose: () => void }) {
  const postOpportunity = useAppStore((s) => s.postOpportunity);
  const [type, setType] = React.useState<Opportunity["type"]>("Job");
  const [title, setTitle] = React.useState("");
  const [org, setOrg] = React.useState("");
  const [location, setLocation] = React.useState("Remote");
  const [remote, setRemote] = React.useState(true);
  const [description, setDescription] = React.useState("");
  const [compensation, setCompensation] = React.useState("");
  const [deadline, setDeadline] = React.useState("");
  const [tags, setTags] = React.useState("");

  const canSubmit = title.trim() && description.trim();

  const handleSubmit = () => {
    if (!canSubmit) return;
    postOpportunity({
      type,
      title: title.trim(),
      org: org.trim() || "You",
      location: location.trim(),
      remote,
      description: description.trim(),
      matchScore: 100,
      reasons: [
        "You posted this — it's your opportunity.",
        "Applicants are ranked by their interest-graph fit.",
      ],
      tags: tags ? tags.split(",").map((t) => t.trim()).filter(Boolean) : [type],
      postedAt: "just now",
      deadline: deadline.trim() || undefined,
      compensation: compensation.trim() || undefined,
    });
    toast.success("Opportunity posted! Members will see it ranked by fit.");
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-background/80 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-2xl border border-border/60 bg-card p-5 scrollbar-thin sm:rounded-2xl"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <Plus className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold">Post an opportunity</h3>
              <p className="text-[11px] text-muted-foreground">Reach members ranked by interest fit</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8">
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="mt-4 space-y-3">
          <div>
            <label className="text-xs font-medium text-muted-foreground">Type</label>
            <Select value={type} onValueChange={(v) => setType(v as Opportunity["type"])}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {OPP_TYPES.map((t) => (
                  <SelectItem key={t} value={t}>{t}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Title *</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Senior ML Engineer — Retrieval & Inference"
              className="mt-1"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs font-medium text-muted-foreground">Org / Poster</label>
              <Input
                value={org}
                onChange={(e) => setOrg(e.target.value)}
                placeholder="Your name or company"
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Location</label>
              <Input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City or Remote"
                className="mt-1"
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Description *</label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What's the opportunity? What are you looking for?"
              className="mt-1 min-h-[80px]"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs font-medium text-muted-foreground">Compensation</label>
              <Input
                value={compensation}
                onChange={(e) => setCompensation(e.target.value)}
                placeholder="e.g. $5k–$8k or Equity"
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Deadline</label>
              <Input
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                placeholder="e.g. Closes in 14 days"
                className="mt-1"
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Tags (comma-separated)</label>
            <Input
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="e.g. AI, Remote, Senior"
              className="mt-1"
            />
          </div>
          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={remote}
              onChange={(e) => setRemote(e.target.checked)}
              className="h-4 w-4 rounded border-input"
            />
            Remote OK
          </label>
        </div>

        <div className="mt-4 flex gap-2">
          <Button variant="outline" className="flex-1" onClick={onClose}>
            Cancel
          </Button>
          <Button className="flex-1 gap-1.5" disabled={!canSubmit} onClick={handleSubmit}>
            <Plus className="w-4 h-4" /> Post opportunity
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function ApplicantsDialog({
  opportunity,
  onClose,
}: {
  opportunity: Opportunity;
  onClose: () => void;
}) {
  const applicants = getApplicants(opportunity.id);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-background/80 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-2xl border border-border/60 bg-card p-5 scrollbar-thin sm:rounded-2xl"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <Inbox className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold">Applicants</h3>
              <p className="text-[11px] text-muted-foreground">{opportunity.title}</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8">
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="mt-3 rounded-lg border border-primary/20 bg-primary/5 p-2.5">
          <p className="flex items-center gap-1.5 text-[11px] text-primary">
            <Sparkles className="w-3 h-3" /> Applicants are ranked by interest-graph fit, not CVs.
          </p>
        </div>

        <div className="mt-4 space-y-2.5">
          {applicants.map((a, i) => (
            <motion.div
              key={a.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="rounded-lg border border-border/50 bg-card/40 p-3"
            >
              <div className="flex items-start gap-2.5">
                <Avatar className="h-9 w-9">
                  <AvatarImage src={a.avatar} alt={a.name} />
                  <AvatarFallback>{a.name[0]}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-semibold">{a.name}</p>
                    <Badge className="gap-1 bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/20 text-[9px]">
                      {a.compatibility}% fit
                    </Badge>
                  </div>
                  <p className="truncate text-[11px] text-muted-foreground">{a.role} · {a.location}</p>
                  <p className="mt-1.5 text-[11px] italic text-muted-foreground">“{a.note}”</p>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {a.sharedInterests.slice(0, 3).map((t) => (
                      <Badge key={t} variant="outline" className="text-[9px]">{t}</Badge>
                    ))}
                  </div>
                </div>
              </div>
              <div className="mt-2.5 flex gap-1.5">
                <Button
                  size="sm"
                  className="h-7 flex-1 gap-1 text-[11px]"
                  onClick={() => {
                    useAppStore.getState().openDM(a.id);
                    onClose();
                  }}
                >
                  <MessageCircle className="w-3 h-3" /> Message
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 flex-1 gap-1 text-[11px]"
                  onClick={() => toast.success(`Shortlisted ${a.name}`)}
                >
                  <Check className="w-3 h-3" /> Shortlist
                </Button>
                <span className="self-center text-[10px] text-muted-foreground">{a.appliedAt}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}
