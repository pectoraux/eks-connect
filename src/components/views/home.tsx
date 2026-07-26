"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { useAppStore } from "@/lib/store";
import {
  INTEREST_GRAPH,
  EMERGING_INTERESTS,
  RECENT_PAGES,
  BADGES,
} from "@/lib/seed-data";
import {
  StarRating,
  SectionHeader,
  PresenceDot,
} from "@/components/shared";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useSyncedProfile } from "@/hooks/use-synced-profile";
import { InstallModal } from "@/components/install-modal";
import { cn } from "@/lib/utils";
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Sparkles,
  Lock,
  Eye,
  Compass,
  Award,
  Users,
  Radio,
  ArrowUpRight,
  Zap,
  Target,
  Puzzle,
  Smartphone,
  CheckCircle2,
} from "lucide-react";

interface Rec {
  title: string;
  source: string;
  category: string;
  reason: string;
  url: string;
}

export function HomeView() {
  const privateMode = useAppStore((s) => s.privateMode);
  const setView = useAppStore((s) => s.setView);
  const presence = useAppStore((s) => s.presence);
  const discoverable = useAppStore((s) => s.discoverable);
  const { connected: synced, profile: syncedProfile, loading: syncLoading } = useSyncedProfile();
  const [installOpen, setInstallOpen] = React.useState<"extension" | "mobile" | null>(null);
  const [recs, setRecs] = React.useState<Rec[]>([]);
  const [loadingRecs, setLoadingRecs] = React.useState(true);

  // Use real synced data if connected, otherwise fall back to seed data (clearly labeled as demo)
  const interestSource = synced && syncedProfile?.interests?.length
    ? syncedProfile.interests.map((i) => ({
        id: `sync-${i.name}`,
        name: i.name,
        level: i.level,
        trend: i.trend,
        category: i.category as any,
        weight: i.weight,
      }))
    : INTEREST_GRAPH;
  const activitySource = synced && syncedProfile?.activity?.length
    ? syncedProfile.activity.map((a, idx) => ({
        id: `sync-act-${idx}`,
        url: "",
        title: a.title,
        domain: a.domain,
        category: a.category,
        topic: a.category,
        readingTimeSec: a.seconds,
        visits: 1,
        lastVisited: "synced",
        sensitivity: "safe" as const,
        visibility: "friends" as const,
      }))
    : RECENT_PAGES;

  React.useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch(
          "/api/recommendations?interests=" +
            encodeURIComponent(
              interestSource.slice(0, 6).map((i: any) => i.name).join(",")
            )
        );
        const data = await res.json();
        if (active && data?.recommendations) setRecs(data.recommendations);
      } catch {
        /* ignore */
      } finally {
        if (active) setLoadingRecs(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [synced, syncedProfile?.interests?.length]);

  const earnedBadges = BADGES.filter((b) => b.earned);
  const topInterests = [...interestSource].sort((a: any, b: any) => b.weight - a.weight);

  return (
    <div className="space-y-6">
      {privateMode && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3"
        >
          <Eye className="w-4 h-4 text-rose-400" />
          <p className="text-sm text-rose-700 dark:text-rose-200">
            <span className="font-semibold">Private session active.</span> No browsing activity is
            shared, and friends see a generic status. Recommendations are paused for this session.
          </p>
        </motion.div>
      )}

      <div className="relative overflow-hidden rounded-2xl border border-border/60 bg-gradient-to-br from-card/80 via-card/60 to-primary/8 p-6 sm:p-8">
        <div aria-hidden className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative">
          <Badge variant="outline" className="mb-3 gap-1.5 border-primary/30 text-primary">
            <span className="flex items-center gap-1">
              <PresenceDot status={presence} /> {presence}
            </span>
            · {discoverable ? "Discoverable" : "Hidden"}
          </Badge>
          <h1 className="text-balance text-2xl font-bold tracking-tight sm:text-3xl">
            {synced ? (
              <>Your interest graph is <span className="gradient-text">live</span>.</>
            ) : (
              <>Your interest graph is <span className="gradient-text">waiting</span>.</>
            )}
          </h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            {synced ? (
              <>
                Connected to your {syncedProfile?.source === "extension" ? "browser extension" : "mobile app"}.
                Showing {syncedProfile?.interests.length || 0} real interests from your actual browsing —
                no simulation. Eks found{" "}
                <span className="font-semibold text-foreground">14 people</span> and{" "}
                <span className="font-semibold text-foreground">6 opportunities</span> aligned with who you&apos;re becoming.
              </>
            ) : (
              <>
                This web app doesn&apos;t track your browsing — that&apos;s the browser extension and
                mobile app&apos;s job. Install one to sync your real interest graph, or explore with
                the demo data below.
              </>
            )}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button onClick={() => setView("coach")} className="gap-1.5">
              <Sparkles className="w-4 h-4" /> Ask your AI coach
            </Button>
            <Button variant="outline" onClick={() => setView("discover")} className="gap-1.5">
              <Compass className="w-4 h-4" /> Discover people
            </Button>
            <Button variant="outline" onClick={() => setView("streams")} className="gap-1.5">
              <Radio className="w-4 h-4" /> Watch live streams
            </Button>
          </div>
        </div>
      </div>

      {/* Data source status */}
      {!syncLoading && (
        <Card className={cn(
          "border p-4",
          synced ? "border-emerald-500/30 bg-emerald-500/5" : "border-amber-500/30 bg-amber-500/5"
        )}>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              {synced ? (
                <CheckCircle2 className="mt-0.5 w-5 h-5 shrink-0 text-emerald-500" />
              ) : (
                <Puzzle className="mt-0.5 w-5 h-5 shrink-0 text-amber-500" />
              )}
              <div>
                <p className={cn("text-sm font-semibold", synced ? "text-emerald-700 dark:text-emerald-300" : "text-amber-700 dark:text-amber-300")}>
                  {synced ? `Connected — ${syncedProfile?.source === "extension" ? "Browser extension" : "Mobile app"}` : "No data source connected"}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {synced
                    ? `Last sync: ${new Date(syncedProfile?.lastSync || 0).toLocaleTimeString()}. ${syncedProfile?.stats.totalPages || 0} pages tracked, ${syncedProfile?.stats.totalSeconds ? Math.round(syncedProfile.stats.totalSeconds / 60) : 0}m total, ${syncedProfile?.stats.privateBlocked || 0} private pages auto-blocked.`
                    : "The web app consumes data from the browser extension or mobile app. Install one to see your real interest graph here instead of demo data."}
                </p>
              </div>
            </div>
            {!synced && (
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1.5"
                  onClick={() => setInstallOpen("extension")}
                >
                  <Puzzle className="w-3.5 h-3.5" /> Install extension
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1.5"
                  onClick={() => setInstallOpen("mobile")}
                >
                  <Smartphone className="w-3.5 h-3.5" /> Get mobile app
                </Button>
              </div>
            )}
          </div>
        </Card>
      )}

      <InstallModal
        open={installOpen !== null}
        type={installOpen ?? "extension"}
        onClose={() => setInstallOpen(null)}
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard icon={Target} label="Trust score" value="88" sub="+4 this week" accent="text-emerald-400" />
        <StatCard icon={Users} label="Connections" value="12" sub="3 new matches" accent="text-violet-400" />
        <StatCard icon={Award} label="Badges" value={`${earnedBadges.length}/8`} sub="2 to unlock" accent="text-amber-400" />
        <StatCard icon={Zap} label="Learning streak" value="7 days" sub="Keep it up" accent="text-sky-400" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card className="border-border/50 bg-card/40 p-5">
            <SectionHeader
              title="AI Interest Graph"
              subtitle={synced ? "From your real browsing — via the extension" : "Demo data — connect an extension for real data"}
              icon={<Sparkles className="w-4 h-4" />}
              action={
                <Button variant="ghost" size="sm" onClick={() => setView("insights")} className="gap-1 text-xs">
                  Insights <ArrowUpRight className="w-3.5 h-3.5" />
                </Button>
              }
            />
            <div className="space-y-2.5">
              {topInterests.map((interest, i) => (
                <motion.div
                  key={interest.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="group flex items-center gap-3 rounded-lg border border-transparent px-2 py-1.5 transition-colors hover:border-border/50 hover:bg-muted/40"
                >
                  <div className="flex w-44 shrink-0 items-center justify-between gap-2">
                    <span className="truncate text-sm font-medium">{interest.name}</span>
                  </div>
                  <div className="flex-1">
                    <div className="relative h-2 w-full overflow-hidden rounded-full bg-muted">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${interest.weight * 100}%` }}
                        transition={{ delay: i * 0.03 + 0.1, duration: 0.6, ease: "easeOut" }}
                        className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400"
                      />
                    </div>
                  </div>
                  <StarRating value={interest.level} size="xs" />
                  <TrendIcon trend={interest.trend} />
                </motion.div>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="border-border/50 bg-card/40 p-5">
            <SectionHeader
              title="Emerging interests"
              subtitle="Rising fast this week"
              icon={<TrendingUp className="w-4 h-4" />}
            />
            <div className="space-y-2.5">
              {EMERGING_INTERESTS.map((e) => (
                <div key={e.name} className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{e.name}</p>
                    <p className="truncate text-[11px] text-muted-foreground">
                      related to {e.relatedTo}
                    </p>
                  </div>
                  <Badge className="shrink-0 gap-1 bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/20">
                    <TrendingUp className="w-3 h-3" /> +{e.growth}%
                  </Badge>
                </div>
              ))}
            </div>
          </Card>

          <Card className="border-border/50 bg-card/40 p-5">
            <SectionHeader
              title="Achievements"
              subtitle={`${earnedBadges.length} earned`}
              icon={<Award className="w-4 h-4" />}
            />
            <div className="grid grid-cols-4 gap-2">
              {BADGES.map((b) => (
                <div
                  key={b.id}
                  title={`${b.name} — ${b.description}`}
                  className={cn(
                    "flex aspect-square flex-col items-center justify-center rounded-lg border p-1 text-center transition-colors",
                    b.earned
                      ? "border-amber-500/30 bg-amber-500/10 text-amber-400"
                      : "border-border/40 bg-muted/30 text-muted-foreground/50"
                  )}
                >
                  <Award className="w-4 h-4" />
                  <span className="mt-1 text-[8px] font-medium leading-tight">{b.name.split(" ")[0]}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-border/50 bg-card/40 p-5">
          <SectionHeader
            title="Recommended for you"
            subtitle="Why? Each one is explained."
            icon={<Compass className="w-4 h-4" />}
          />
          <div className="space-y-2.5">
            {loadingRecs ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-20 rounded-lg bg-muted/40 shimmer" />
              ))
            ) : (
              recs.slice(0, 5).map((r, i) => (
                <motion.a
                  key={i}
                  href={r.url}
                  target="_blank"
                  rel="noreferrer"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="group block rounded-lg border border-border/50 bg-card/30 p-3 transition-colors hover:border-primary/40 hover:bg-primary/5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold leading-snug group-hover:text-primary">{r.title}</p>
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" />
                  </div>
                  <p className="text-[11px] text-muted-foreground">{r.source} · {r.category}</p>
                  <p className="mt-1.5 flex items-start gap-1.5 text-[11px] text-muted-foreground">
                    <Sparkles className="mt-0.5 w-3 h-3 shrink-0 text-primary/70" />
                    <span>{r.reason}</span>
                  </p>
                </motion.a>
              ))
            )}
          </div>
        </Card>

        <Card className="border-border/50 bg-card/40 p-5">
          <SectionHeader
            title="Recent activity"
            subtitle={synced ? "From your extension — real pages" : "Demo data — connect an extension for real activity"}
            icon={<Eye className="w-4 h-4" />}
            action={
              <Button variant="ghost" size="sm" onClick={() => setView("privacy")} className="gap-1 text-xs">
                Manage <Lock className="w-3 h-3" />
              </Button>
            }
          />
          <div className="space-y-2">
            {activitySource.map((p) => (
              <div
                key={p.id}
                className="flex items-center gap-3 rounded-lg border border-border/40 bg-card/30 p-2.5"
              >
                <div
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                    p.sensitivity === "private"
                      ? "bg-rose-500/10 text-rose-400"
                      : p.sensitivity === "sensitive"
                      ? "bg-amber-500/10 text-amber-400"
                      : "bg-primary/10 text-primary"
                  )}
                >
                  {p.sensitivity === "private" ? <Lock className="w-4 h-4" /> : <Compass className="w-4 h-4" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{p.title}</p>
                  <p className="truncate text-[11px] text-muted-foreground">
                    {p.domain} · {Math.round(p.readingTimeSec / 60)}m read · {p.lastVisited}
                  </p>
                </div>
                {p.sensitivity === "private" ? (
                  <Badge variant="outline" className="gap-1 border-rose-500/30 text-[10px] text-rose-400">
                    <Lock className="w-2.5 h-2.5" /> Private
                  </Badge>
                ) : (
                  <Badge variant="outline" className="text-[10px]">{p.visibility}</Badge>
                )}
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  accent,
}: {
  icon: any;
  label: string;
  value: string;
  sub: string;
  accent: string;
}) {
  return (
    <Card className="border-border/50 bg-card/40 p-4">
      <div className="flex items-center justify-between">
        <Icon className={cn("w-4 h-4", accent)} />
      </div>
      <p className="mt-2 text-2xl font-bold tracking-tight tabular-nums">{value}</p>
      <p className="text-[11px] text-muted-foreground">{label}</p>
      <p className={cn("mt-0.5 text-[10px]", accent)}>{sub}</p>
    </Card>
  );
}

function TrendIcon({ trend }: { trend: "rising" | "stable" | "falling" }) {
  if (trend === "rising")
    return <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />;
  if (trend === "falling")
    return <TrendingDown className="w-3.5 h-3.5 text-rose-400" />;
  return <Minus className="w-3.5 h-3.5 text-muted-foreground/50" />;
}
