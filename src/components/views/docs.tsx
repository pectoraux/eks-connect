"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { DOC_GUIDES, type DocGuide } from "@/lib/docs-content";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  User,
  Rocket,
  DollarSign,
  Radio,
  Terminal,
  BookOpen,
  ChevronRight,
  Lightbulb,
  type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  user: User,
  rocket: Rocket,
  dollar: DollarSign,
  radio: Radio,
  terminal: Terminal,
};

export function DocsView() {
  const [activeId, setActiveId] = React.useState(DOC_GUIDES[0].id);
  const active = DOC_GUIDES.find((g) => g.id === activeId)!;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl border border-border/60 bg-gradient-to-br from-card/80 via-card/60 to-primary/8 p-6 sm:p-8">
        <div aria-hidden className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative">
          <Badge variant="outline" className="mb-3 gap-1.5 border-primary/30 text-primary">
            <BookOpen className="w-3 h-3" /> Documentation &amp; Guides
          </Badge>
          <h1 className="text-balance text-2xl font-bold tracking-tight sm:text-3xl">
            Guides for every user type
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Complete documentation covering <span className="font-semibold text-foreground">what</span>{" "}
            each feature is, <span className="font-semibold text-foreground">why</span> it exists, and{" "}
            <span className="font-semibold text-foreground">how</span> to use it. Pick the guide that
            matches your role — or read the Admin &amp; Developer guide to maintain the codebase.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        {/* Guide selector */}
        <div className="lg:col-span-1">
          <Card className="border-border/50 bg-card/40 p-3 lg:sticky lg:top-6">
            <p className="px-2 pb-2 pt-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
              Guides
            </p>
            <nav className="flex flex-col gap-1">
              {DOC_GUIDES.map((g) => {
                const Icon = ICONS[g.icon] ?? BookOpen;
                const on = activeId === g.id;
                return (
                  <button
                    key={g.id}
                    onClick={() => setActiveId(g.id)}
                    className={cn(
                      "group flex items-start gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors",
                      on ? "bg-primary/12 text-foreground" : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                    )}
                  >
                    <Icon className={cn("mt-0.5 w-4 h-4 shrink-0", on ? g.accent : "text-muted-foreground group-hover:text-foreground")} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{g.title}</p>
                      <p className="truncate text-[10px] text-muted-foreground">{g.audience}</p>
                    </div>
                    {on && <ChevronRight className="mt-1 w-3.5 h-3.5 text-muted-foreground" />}
                  </button>
                );
              })}
            </nav>
          </Card>
        </div>

        {/* Guide content */}
        <div className="lg:col-span-3">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeId}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <GuideContent guide={active} />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function GuideContent({ guide }: { guide: DocGuide }) {
  const Icon = ICONS[guide.icon] ?? BookOpen;
  return (
    <div className="space-y-5">
      {/* Guide intro */}
      <Card className="border-border/50 bg-card/40 p-6">
        <div className="flex items-start gap-3">
          <div className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10", guide.accent)}>
            <Icon className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold tracking-tight">{guide.title}</h2>
            <p className="text-sm text-muted-foreground">{guide.subtitle}</p>
            <Badge variant="outline" className="mt-2 text-[10px]">For: {guide.audience}</Badge>
          </div>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-foreground/80">{guide.intro}</p>
      </Card>

      {/* Sections */}
      {guide.sections.map((section) => (
        <div key={section.heading} className="space-y-3">
          <div className="flex items-center gap-2 px-1">
            <div className="h-px flex-1 bg-border/60" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {section.heading}
            </h3>
            <div className="h-px flex-1 bg-border/60" />
          </div>
          {section.features.map((f, i) => (
            <FeatureCard key={i} feature={f} accent={guide.accent} />
          ))}
        </div>
      ))}

      {/* Footer note */}
      <Card className="border-primary/20 bg-primary/5 p-4">
        <p className="text-xs text-muted-foreground">
          <span className="font-semibold text-primary">Need more help?</span> Ask the AI Coach
          (sidebar) any question about using Eks Connect — it knows your setup and can give
          personalized guidance. For codebase questions, see the Admin &amp; Developer guide.
        </p>
      </Card>
    </div>
  );
}

function FeatureCard({
  feature,
  accent,
}: {
  feature: DocGuide["sections"][number]["features"][number];
  accent: string;
}) {
  const [open, setOpen] = React.useState(false);
  return (
    <Card className="overflow-hidden border-border/50 bg-card/40">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-3 p-4 text-left transition-colors hover:bg-muted/30"
      >
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">{feature.title}</p>
          <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{feature.what}</p>
        </div>
        <ChevronRight className={cn("w-4 h-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-90")} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="space-y-3 border-t border-border/50 p-4">
              <div>
                <p className={cn("text-[10px] font-semibold uppercase tracking-wider", accent)}>What</p>
                <p className="mt-0.5 text-sm leading-relaxed text-foreground/80">{feature.what}</p>
              </div>
              <div>
                <p className={cn("text-[10px] font-semibold uppercase tracking-wider", accent)}>Why</p>
                <p className="mt-0.5 text-sm leading-relaxed text-foreground/80">{feature.why}</p>
              </div>
              <div>
                <p className={cn("text-[10px] font-semibold uppercase tracking-wider", accent)}>How</p>
                <ol className="mt-1 space-y-1.5">
                  {feature.how.map((step, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm leading-relaxed text-foreground/80">
                      <span className={cn("mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-primary/15 text-[10px] font-bold", accent)}>
                        {i + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
              {feature.tip && (
                <div className="flex items-start gap-2 rounded-lg border border-amber-500/20 bg-amber-500/5 p-2.5">
                  <Lightbulb className="mt-0.5 w-3.5 h-3.5 shrink-0 text-amber-400" />
                  <p className="text-xs leading-relaxed text-amber-700 dark:text-amber-200/90">
                    <span className="font-semibold">Tip:</span> {feature.tip}
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}
