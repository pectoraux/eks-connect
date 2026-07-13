"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RELATIONSHIP_MODES } from "@/lib/seed-data";
import {
  ShieldCheck,
  Lock,
  Eye,
  EyeOff,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Check,
  Compass,
  Users,
  Briefcase,
  Heart,
  Brain,
  Mail,
  Clock,
  ScrollText,
  Bookmark,
  LayoutPanelTop,
  Search,
  type LucideIcon,
} from "lucide-react";
import type { AppPermissions, RelationshipMode } from "@/lib/types";

const PERMISSION_GROUPS: {
  key: keyof AppPermissions;
  title: string;
  desc: string;
  icon: LucideIcon;
  sensitive?: boolean;
}[] = [
  { key: "visitedUrls", title: "Visited URLs & domains", desc: "Which sites you open, to build your interest graph.", icon: Compass },
  { key: "readingTime", title: "Reading time & scroll", desc: "How long you engage, to weight your interests.", icon: Clock },
  { key: "scrollBehavior", title: "Scroll & engagement", desc: "Depth of reading, to detect true interest.", icon: ScrollText },
  { key: "searchQueries", title: "Search queries", desc: "What you search for, to refine topics.", icon: Search, sensitive: true },
  { key: "bookmarks", title: "Bookmarks", desc: "Pages you save, to surface your priorities.", icon: Bookmark },
  { key: "openTabs", title: "Open tabs (live)", desc: "Current tabs for live browsing with friends.", icon: LayoutPanelTop, sensitive: true },
  { key: "shareEmbeddings", title: "Share anonymized embeddings", desc: "Upload vector embeddings (never raw pages) for matching.", icon: Brain },
  { key: "discoverable", title: "Be discoverable", desc: "Let others browsing similar pages find you.", icon: Users },
  { key: "liveBrowsing", title: "Live browsing with friends", desc: "Share current page with approved friends only.", icon: Eye, sensitive: true },
  { key: "nearbyDiscovery", title: "Nearby discovery", desc: "Show approximate distance to people near you.", icon: Compass },
];

const STEPS = ["Welcome", "Permissions", "Intentions", "Goals", "Ready"] as const;

export function Onboarding() {
  const setOnboarded = useAppStore((s) => s.setOnboarded);
  const setPermissions = useAppStore((s) => s.setPermissions);
  const permissions = useAppStore((s) => s.permissions);
  const relationshipModes = useAppStore((s) => s.relationshipModes);
  const toggleRelationshipMode = useAppStore((s) => s.toggleRelationshipMode);
  const goals = useAppStore((s) => s.goals);
  const toggleGoal = useAppStore((s) => s.toggleGoal);
  const setDiscoverable = useAppStore((s) => s.setDiscoverable);
  const [step, setStep] = React.useState(0);

  const next = () => setStep((s) => Math.min(s + 1, STEPS.length - 1));
  const back = () => setStep((s) => Math.max(s - 1, 0));

  const finish = () => {
    // auto-enable discoverable if user enabled the permission
    if (permissions.discoverable) setDiscoverable(true);
    setOnboarded(true);
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-background">
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 bg-dots opacity-40" />
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[520px] bg-gradient-to-b from-primary/12 via-primary/3 to-transparent"
      />

      {/* progress */}
      <header className="border-b border-border/40">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400 to-teal-600">
              <svg viewBox="0 0 24 24" className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                <circle cx="6" cy="6" r="2" /><circle cx="18" cy="6" r="2" /><circle cx="6" cy="18" r="2" /><circle cx="18" cy="18" r="2" />
                <circle cx="12" cy="12" r="2.5" fill="currentColor" stroke="none" />
                <path d="M6 6L12 12M18 6L12 12M6 18L12 12M18 18L12 12" />
              </svg>
            </div>
            <span className="text-sm font-bold tracking-tight">Eks Connect</span>
          </div>
          <div className="flex items-center gap-1.5">
            {STEPS.map((_, i) => (
              <span
                key={i}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300",
                  i === step ? "w-7 bg-primary" : i < step ? "w-4 bg-primary/60" : "w-4 bg-muted-foreground/25"
                )}
              />
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-5 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
          >
            {step === 0 && <WelcomeStep />}
            {step === 1 && (
              <PermissionsStep
                permissions={permissions}
                setPermissions={setPermissions}
                togglePermission={(k, v) => useAppStore.getState().setPermission(k, v)}
              />
            )}
            {step === 2 && (
              <IntentionsStep
                selected={relationshipModes}
                toggle={toggleRelationshipMode}
              />
            )}
            {step === 3 && <GoalsStep goals={goals} toggle={toggleGoal} />}
            {step === 4 && <ReadyStep permissions={permissions} modes={relationshipModes} />}
          </motion.div>
        </AnimatePresence>

        <div className="mt-8 flex items-center justify-between">
          <Button
            variant="ghost"
            onClick={back}
            disabled={step === 0}
            className="gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </Button>
          {step < STEPS.length - 1 ? (
            <Button onClick={next} className="gap-1.5">
              Continue <ArrowRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button onClick={finish} className="gap-1.5" size="lg">
              Enter Eks Connect <Sparkles className="w-4 h-4" />
            </Button>
          )}
        </div>
      </main>
    </div>
  );
}

function WelcomeStep() {
  return (
    <div className="text-center">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 shadow-xl shadow-primary/30"
      >
        <Sparkles className="w-8 h-8 text-white" />
      </motion.div>
      <Badge variant="outline" className="mb-4 gap-1.5 border-primary/30 text-primary">
        <ShieldCheck className="w-3 h-3" /> Privacy-first · Permission-based
      </Badge>
      <h1 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">
        Your browser already knows who you are.
        <br />
        <span className="gradient-text">Let's make it useful — privately.</span>
      </h1>
      <p className="mx-auto mt-4 max-w-xl text-balance text-muted-foreground">
        Eks Connect turns your browsing into an evolving AI interest graph — to help you discover
        friends, collaborators, mentors, founders, investors, and opportunities that align with who
        you actually are. Nothing is collected without your explicit consent.
      </p>
      <div className="mx-auto mt-8 grid max-w-2xl grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          { icon: Lock, title: "Local-first", desc: "Raw history never leaves your device." },
          { icon: Brain, title: "AI interest graph", desc: "An evolving profile, not a log." },
          { icon: Users, title: "Real connection", desc: "People & opportunities, explained." },
        ].map((f) => (
          <Card key={f.title} className="border-border/50 bg-card/50 p-4 text-left">
            <f.icon className="w-5 h-5 text-primary" />
            <p className="mt-2 text-sm font-semibold">{f.title}</p>
            <p className="text-xs text-muted-foreground">{f.desc}</p>
          </Card>
        ))}
      </div>
      <p className="mt-6 text-xs text-muted-foreground">
        Not a surveillance tool. By design, sensitive sites (banking, medical, email, government) are
        never shared — even with friends.
      </p>
    </div>
  );
}

function PermissionsStep({
  permissions,
  setPermissions,
  togglePermission,
}: {
  permissions: AppPermissions;
  setPermissions: (p: Partial<AppPermissions>) => void;
  togglePermission: (k: keyof AppPermissions, v: boolean) => void;
}) {
  const enableAll = () =>
    setPermissions(
      Object.fromEntries(PERMISSION_GROUPS.map((g) => [g.key, true])) as Partial<AppPermissions>
    );
  const enableSafe = () =>
    setPermissions({
      visitedUrls: true,
      readingTime: true,
      scrollBehavior: true,
      bookmarks: true,
      shareEmbeddings: true,
      discoverable: true,
      nearbyDiscovery: true,
      searchQueries: false,
      openTabs: false,
      liveBrowsing: false,
    });

  return (
    <div>
      <div className="mb-6 flex items-start gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-xl font-bold tracking-tight">Choose what to share</h2>
          <p className="text-sm text-muted-foreground">
            Granular, revocable, anytime. Toggle only what you're comfortable with. You can change
            these later in Privacy.
          </p>
        </div>
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={enableSafe} className="gap-1.5">
          <Check className="w-3.5 h-3.5 text-primary" /> Recommended (privacy-safe)
        </Button>
        <Button size="sm" variant="outline" onClick={enableAll} className="gap-1.5">
          Enable all
        </Button>
      </div>
      <div className="grid gap-2.5 sm:grid-cols-2">
        {PERMISSION_GROUPS.map((g) => {
          const on = permissions[g.key];
          return (
            <Card
              key={g.key}
              className={cn(
                "flex items-start gap-3 border p-3.5 transition-colors",
                on ? "border-primary/40 bg-primary/5" : "border-border/50 bg-card/40"
              )}
            >
              <div
                className={cn(
                  "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                  on ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"
                )}
              >
                <g.icon className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold">{g.title}</p>
                  {g.sensitive && (
                    <Badge variant="outline" className="h-4 gap-0.5 px-1 text-[9px] text-amber-500 border-amber-500/40">
                      <Lock className="w-2.5 h-2.5" /> sensitive
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">{g.desc}</p>
              </div>
              <Switch checked={on} onCheckedChange={(v) => togglePermission(g.key, v)} />
            </Card>
          );
        })}
      </div>
      <p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
        <Lock className="w-3.5 h-3.5 text-amber-500" />
        Sensitive permissions (search queries, open tabs, live browsing) are off by default and only
        used for the feature they enable.
      </p>
    </div>
  );
}

function IntentionsStep({
  selected,
  toggle,
}: {
  selected: RelationshipMode[];
  toggle: (m: RelationshipMode) => void;
}) {
  const icons: Partial<Record<RelationshipMode, LucideIcon>> = {
    Friends: Users,
    Dating: Heart,
    Networking: Users,
    "Co-founder": Briefcase,
    Mentor: Brain,
    Mentorship: Brain,
    Hiring: Briefcase,
    "Job Seeking": Briefcase,
    Freelancing: Briefcase,
    Investing: Briefcase,
    "Invest in Founders": Briefcase,
    Learning: Brain,
    "Study Partner": Brain,
    Gaming: Sparkles,
    Travel: Compass,
    "Local Community": Users,
  };
  return (
    <div>
      <div className="mb-6 flex items-start gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Compass className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-xl font-bold tracking-tight">What are you looking for?</h2>
          <p className="text-sm text-muted-foreground">
            Pick one or more intentions. This shapes every recommendation the AI makes.
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {RELATIONSHIP_MODES.map((m) => {
          const on = selected.includes(m);
          const Icon = icons[m] ?? Sparkles;
          return (
            <button
              key={m}
              onClick={() => toggle(m)}
              className={cn(
                "flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-medium transition-all",
                on
                  ? "border-primary bg-primary/15 text-primary"
                  : "border-border/60 bg-card/40 text-muted-foreground hover:border-primary/40 hover:text-foreground"
              )}
            >
              <Icon className="w-3.5 h-3.5" />
              {m}
              {on && <Check className="w-3.5 h-3.5" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function GoalsStep({
  goals,
  toggle,
}: {
  goals: { id: string; text: string; mode: RelationshipMode; active: boolean }[];
  toggle: (id: string) => void;
}) {
  return (
    <div>
      <div className="mb-6 flex items-start gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Sparkles className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-xl font-bold tracking-tight">Tell your AI coach your goals</h2>
          <p className="text-sm text-muted-foreground">
            Eks continuously improves recommendations as these change. Activate the ones that fit
            right now.
          </p>
        </div>
      </div>
      <div className="grid gap-2.5">
        {goals.map((g) => {
          const on = g.active;
          return (
            <button
              key={g.id}
              onClick={() => toggle(g.id)}
              className={cn(
                "flex items-center gap-3 rounded-xl border p-3.5 text-left transition-all",
                on ? "border-primary/40 bg-primary/5" : "border-border/50 bg-card/40 hover:border-border"
              )}
            >
              <div
                className={cn(
                  "flex h-5 w-5 items-center justify-center rounded-md border transition-colors",
                  on ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/40"
                )}
              >
                {on && <Check className="w-3.5 h-3.5" />}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">{g.text}</p>
                <Badge variant="outline" className="mt-1 text-[10px]">{g.mode}</Badge>
              </div>
            </button>
          );
        })}
      </div>
      <p className="mt-4 text-xs text-muted-foreground">
        You can add custom goals anytime from the AI Coach.
      </p>
    </div>
  );
}

function ReadyStep({
  permissions,
  modes,
}: {
  permissions: AppPermissions;
  modes: RelationshipMode[];
}) {
  const granted = Object.values(permissions).filter(Boolean).length;
  return (
    <div className="text-center">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/15 text-primary"
      >
        <ShieldCheck className="w-7 h-7" />
      </motion.div>
      <h2 className="text-2xl font-bold tracking-tight">You're in control</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
        Here's your privacy contract with Eks Connect. You can change any of this instantly.
      </p>
      <Card className="mx-auto mt-6 max-w-md border-border/50 bg-card/50 p-5 text-left">
        <Row label="Permissions granted" value={`${granted} / 10`} />
        <Row label="Intentions selected" value={`${modes.length}`} />
        <Row label="Raw history uploaded" value="Never" valueClass="text-emerald-500" />
        <Row label="Sensitive sites shared" value="Never" valueClass="text-emerald-500" />
        <Row label="Delete everything" value="Anytime" valueClass="text-primary" />
      </Card>
      <p className="mt-5 text-xs text-muted-foreground">
        Your AI interest graph will start forming from the pages you visit — locally, on your device.
      </p>
    </div>
  );
}

function Row({
  label,
  value,
  valueClass,
}: {
  label: string;
  value: string;
  valueClass?: string;
}) {
  return (
    <div className="flex items-center justify-between border-b border-border/40 py-2 last:border-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className={cn("text-sm font-semibold", valueClass)}>{value}</span>
    </div>
  );
}
