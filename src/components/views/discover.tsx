"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PEOPLE } from "@/lib/seed-data";
import { useAppStore } from "@/lib/store";
import { toast } from "sonner";
import {
  CompatibilityRing,
  PresenceDot,
  InterestPill,
  SectionHeader,
} from "@/components/shared";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import {
  Heart,
  X,
  MapPin,
  Sparkles,
  MessageCircle,
  UserPlus,
  Shield,
  Languages,
  Briefcase,
  RefreshCw,
  Filter,
  Check,
  Brain,
} from "lucide-react";
import type { Person, RelationshipMode } from "@/lib/types";
import { RELATIONSHIP_MODES } from "@/lib/seed-data";

export function DiscoverView() {
  const relationshipModes = useAppStore((s) => s.relationshipModes);
  const toggleRelationshipMode = useAppStore((s) => s.toggleRelationshipMode);
  const [filterOnline, setFilterOnline] = React.useState(false);
  const [liked, setLiked] = React.useState<Set<string>>(new Set());
  const [passed, setPassed] = React.useState<Set<string>>(new Set());
  const [selected, setSelected] = React.useState<Person | null>(null);

  const filtered = PEOPLE.filter((p) => {
    if (filterOnline && !p.online) return false;
    if (liked.has(p.id) || passed.has(p.id)) return false;
    return true;
  });

  const deck = filtered.slice(0, 1)[0] ?? null;

  const act = (p: Person, type: "like" | "pass") => {
    if (type === "like") setLiked((s) => new Set(s).add(p.id));
    else setPassed((s) => new Set(s).add(p.id));
  };

  const reset = () => {
    setLiked(new Set());
    setPassed(new Set());
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Discover people"
        subtitle="AI matchmaking on your interest graph — not demographics."
        icon={<Heart className="w-4 h-4" />}
        action={
          <Button variant="ghost" size="sm" onClick={reset} className="gap-1.5 text-xs">
            <RefreshCw className="w-3.5 h-3.5" /> Reset
          </Button>
        }
      />

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Filter className="w-3.5 h-3.5" /> Intentions:
        </span>
        {RELATIONSHIP_MODES.slice(0, 11).map((m) => {
          const on = relationshipModes.includes(m as RelationshipMode);
          return (
            <button
              key={m}
              onClick={() => toggleRelationshipMode(m as RelationshipMode)}
              className={cn(
                "rounded-full border px-2.5 py-1 text-xs font-medium transition-all",
                on
                  ? "border-rose-400/50 bg-rose-500/15 text-rose-300"
                  : "border-border/60 bg-card/40 text-muted-foreground hover:text-foreground"
              )}
            >
              {m}
            </button>
          );
        })}
        <span className="mx-1 h-4 w-px bg-border/60" />
        <button
          onClick={() => setFilterOnline((v) => !v)}
          className={cn(
            "flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-all",
            filterOnline
              ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-300"
              : "border-border/60 bg-card/40 text-muted-foreground hover:text-foreground"
          )}
        >
          <PresenceDot status="online" /> Online now
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Swipe deck */}
        <div className="lg:col-span-3">
          <AnimatePresence mode="wait">
            {deck ? (
              <SwipeCard key={deck.id} person={deck} onLike={() => act(deck, "like")} onPass={() => act(deck, "pass")} onOpen={() => setSelected(deck)} />
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex h-[420px] flex-col items-center justify-center rounded-2xl border border-dashed border-border/60 bg-card/30 p-8 text-center"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <Check className="w-7 h-7" />
                </div>
                <p className="mt-4 text-lg font-semibold">You&apos;ve reviewed everyone</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {liked.size} liked · {passed.size} passed. Reset to see them again, or adjust your filters.
                </p>
                <Button onClick={reset} className="mt-4 gap-1.5">
                  <RefreshCw className="w-4 h-4" /> Start over
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Side: AI matchmaking insights + liked */}
        <div className="space-y-6 lg:col-span-2">
          <Card className="border-border/50 bg-card/40 p-5">
            <SectionHeader
              title="AI matchmaking"
              subtitle="Based on embeddings, not selfies"
              icon={<Brain className="w-4 h-4" />}
            />
            <div className="space-y-3">
              <div className="rounded-lg border border-primary/20 bg-primary/5 p-3">
                <p className="text-xs font-semibold text-primary">How compatibility is calculated</p>
                <ul className="mt-1.5 space-y-1 text-[11px] text-muted-foreground">
                  <li>• Shared interests from your browsing-derived embeddings</li>
                  <li>• Complementary skills &amp; career trajectory</li>
                  <li>• Active goals &amp; relationship modes</li>
                  <li>• Communication &amp; lifestyle signals</li>
                </ul>
              </div>
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground">Explainable, not opaque</p>
                {PEOPLE.slice(0, 3).map((p) => (
                  <div key={p.id} className="flex items-center gap-2.5 rounded-lg border border-border/40 bg-card/30 p-2.5">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={p.avatar} alt={p.name} />
                      <AvatarFallback>{p.name[0]}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium">{p.name}</p>
                      <p className="truncate text-[10px] text-muted-foreground">{p.reasons[0]}</p>
                    </div>
                    <span className="text-sm font-bold tabular-nums text-emerald-400">{p.compatibility}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          {liked.size > 0 && (
            <Card className="border-border/50 bg-card/40 p-5">
              <SectionHeader
                title="You liked"
                subtitle={`${liked.size} people`}
                icon={<Heart className="w-4 h-4" />}
              />
              <div className="space-y-2">
                {PEOPLE.filter((p) => liked.has(p.id)).map((p) => (
                  <div key={p.id} className="flex items-center gap-2.5 rounded-lg border border-rose-500/20 bg-rose-500/5 p-2.5">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={p.avatar} alt={p.name} />
                      <AvatarFallback>{p.name[0]}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium">{p.name}</p>
                      <p className="truncate text-[10px] text-muted-foreground">{p.role}</p>
                    </div>
                    <Button size="sm" variant="ghost" className="h-7 gap-1 text-[11px] text-rose-300" onClick={() => useAppStore.getState().openDM(p.id)}>
                      <MessageCircle className="w-3 h-3" /> Say hi
                    </Button>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* All matches grid */}
      <div>
        <SectionHeader
          title="All matches"
          subtitle="Ranked by compatibility to your interest graph"
          icon={<Sparkles className="w-4 h-4" />}
        />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PEOPLE.map((p) => (
            <MatchCard key={p.id} person={p} liked={liked.has(p.id)} onOpen={() => setSelected(p)} />
          ))}
        </div>
      </div>

      {/* Detail dialog */}
      <AnimatePresence>
        {selected && (
          <PersonDetail person={selected} onClose={() => setSelected(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}

function SwipeCard({
  person,
  onLike,
  onPass,
  onOpen,
}: {
  person: Person;
  onLike: () => void;
  onPass: () => void;
  onOpen: () => void;
}) {
  const [exit, setExit] = React.useState<"like" | "pass" | null>(null);

  const handle = (type: "like" | "pass") => {
    setExit(type);
    setTimeout(() => (type === "like" ? onLike() : onPass()), 200);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 10 }}
      animate={{
        opacity: 1,
        scale: 1,
        y: 0,
        x: exit === "like" ? 120 : exit === "pass" ? -120 : 0,
        rotate: exit === "like" ? 8 : exit === "pass" ? -8 : 0,
      }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.7}
      onDragEnd={(_, info) => {
        if (info.offset.x > 100) handle("like");
        else if (info.offset.x < -100) handle("pass");
      }}
      className="relative cursor-grab active:cursor-grabbing"
    >
      <Card className="overflow-hidden border-border/60 bg-card/60">
        <div className="relative h-44 overflow-hidden bg-gradient-to-br from-primary/20 via-card to-violet-500/10">
          <div aria-hidden className="absolute inset-0 bg-dots opacity-30" />
          <div className="absolute right-4 top-4">
            <CompatibilityRing value={person.compatibility} size={64} label="match" />
          </div>
          <div className="absolute bottom-4 left-4 flex items-end gap-3">
            <Avatar className="h-16 w-16 ring-4 ring-card">
              <AvatarImage src={person.avatar} alt={person.name} />
              <AvatarFallback>{person.name[0]}</AvatarFallback>
            </Avatar>
            <div className="pb-1">
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-bold tracking-tight">{person.name}</h3>
                <PresenceDot status={person.presence} />
              </div>
              <p className="text-xs text-muted-foreground">{person.handle}</p>
            </div>
          </div>
          {person.online && (
            <Badge className="absolute left-4 top-4 gap-1 bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Online
            </Badge>
          )}
        </div>

        <div className="p-5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span className="flex items-center gap-1"><Briefcase className="w-3 h-3" /> {person.profession}</span>
            <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {person.location} · {person.distanceKm}km</span>
            <span className="flex items-center gap-1"><Languages className="w-3 h-3" /> {person.languages.join(", ")}</span>
            <span className="flex items-center gap-1"><Shield className="w-3 h-3" /> Trust {person.trustScore}</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed">{person.bio}</p>

          <div className="mt-4">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Why you match</p>
            <ul className="mt-1.5 space-y-1.5">
              {person.reasons.map((r, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-foreground/80">
                  <Sparkles className="mt-0.5 w-3 h-3 shrink-0 text-primary" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Shared interests</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {person.sharedInterests.map((i) => (
                  <InterestPill key={i} name={i} />
                ))}
              </div>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Complementary</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {person.complementaryInterests.map((i) => (
                  <span key={i} className="rounded-full border border-violet-500/30 bg-violet-500/10 px-2.5 py-1 text-xs font-medium text-violet-300">
                    {i}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {person.modes.map((m) => (
              <Badge key={m} variant="outline" className="text-[10px]">{m}</Badge>
            ))}
          </div>

          <div className="mt-5 flex items-center gap-2">
            <Button variant="outline" size="icon" className="h-12 w-12 rounded-full" onClick={() => handle("pass")}>
              <X className="w-5 h-5" />
            </Button>
            <Button variant="outline" size="icon" className="h-12 w-12 rounded-full" onClick={() => useAppStore.getState().openDM(person.id)}>
              <MessageCircle className="w-5 h-5" />
            </Button>
            <Button size="icon" className="h-12 w-12 rounded-full bg-rose-500 hover:bg-rose-600" onClick={() => handle("like")}>
              <Heart className="w-5 h-5" />
            </Button>
            <Button variant="outline" className="ml-auto gap-1.5" onClick={onOpen}>
              <UserPlus className="w-4 h-4" /> View profile
            </Button>
          </div>
          <p className="mt-2 text-center text-[10px] text-muted-foreground">
            Swipe right to like · left to pass
          </p>
        </div>
      </Card>
    </motion.div>
  );
}

function MatchCard({ person, liked, onOpen }: { person: Person; liked: boolean; onOpen: () => void }) {
  return (
    <Card
      className="group cursor-pointer border-border/50 bg-card/40 p-4 transition-all hover:border-primary/40 hover:bg-primary/5"
      onClick={onOpen}
    >
      <div className="flex items-start gap-3">
        <div className="relative">
          <Avatar className="h-12 w-12">
            <AvatarImage src={person.avatar} alt={person.name} />
            <AvatarFallback>{person.name[0]}</AvatarFallback>
          </Avatar>
          {person.online && (
            <span className="absolute -bottom-0.5 -right-0.5">
              <PresenceDot status={person.presence} />
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-sm font-semibold">{person.name}</p>
            <span className="text-sm font-bold tabular-nums text-emerald-400">{person.compatibility}%</span>
          </div>
          <p className="truncate text-[11px] text-muted-foreground">{person.role}</p>
          <p className="truncate text-[10px] text-muted-foreground">{person.location} · {person.distanceKm}km</p>
        </div>
      </div>
      <p className="mt-2.5 line-clamp-2 text-[11px] text-muted-foreground">{person.reasons[0]}</p>
      <div className="mt-2.5 flex flex-wrap gap-1">
        {person.sharedInterests.slice(0, 3).map((i) => (
          <Badge key={i} variant="outline" className="text-[9px]">{i}</Badge>
        ))}
      </div>
      {liked && (
        <Badge className="mt-2 gap-1 bg-rose-500/15 text-rose-400 hover:bg-rose-500/20">
          <Heart className="w-2.5 h-2.5" /> Liked
        </Badge>
      )}
    </Card>
  );
}

function PersonDetail({ person, onClose }: { person: Person; onClose: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-background/80 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-2xl border border-border/60 bg-card p-5 scrollbar-thin sm:rounded-2xl"
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="h-14 w-14">
              <AvatarImage src={person.avatar} alt={person.name} />
              <AvatarFallback>{person.name[0]}</AvatarFallback>
            </Avatar>
            <div>
              <h3 className="text-lg font-bold">{person.name}</h3>
              <p className="text-xs text-muted-foreground">{person.handle}</p>
            </div>
          </div>
          <div className="flex flex-col items-center">
            <CompatibilityRing value={person.compatibility} size={56} label="match" />
          </div>
        </div>
        <p className="mt-3 text-sm">{person.bio}</p>
        <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><Briefcase className="w-3 h-3" /> {person.profession}</span>
          <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {person.location}</span>
          <span className="flex items-center gap-1"><Languages className="w-3 h-3" /> {person.languages.join(", ")}</span>
          <span className="flex items-center gap-1"><Shield className="w-3 h-3" /> Trust {person.trustScore}</span>
        </div>

        <div className="mt-4">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Why you match</p>
          <ul className="mt-1.5 space-y-1.5">
            {person.reasons.map((r, i) => (
              <li key={i} className="flex items-start gap-2 text-xs">
                <Sparkles className="mt-0.5 w-3 h-3 shrink-0 text-primary" />
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Shared</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {person.sharedInterests.map((i) => <InterestPill key={i} name={i} />)}
            </div>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Complementary</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {person.complementaryInterests.map((i) => (
                <span key={i} className="rounded-full border border-violet-500/30 bg-violet-500/10 px-2.5 py-1 text-xs font-medium text-violet-300">{i}</span>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Looking for</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {person.modes.map((m) => <Badge key={m} variant="outline" className="text-[10px]">{m}</Badge>)}
          </div>
        </div>

        <div className="mt-5 flex gap-2">
          <Button className="flex-1 gap-1.5" onClick={() => { onClose(); useAppStore.getState().openDM(person.id); }}>
            <MessageCircle className="w-4 h-4" /> Message
          </Button>
          <ConnectButton person={person} />
          <Button variant="ghost" size="icon" onClick={onClose}><X className="w-4 h-4" /></Button>
        </div>
      </motion.div>
    </motion.div>
  );
}

/** Connect (follow) toggle for a discovered person. */
function ConnectButton({ person }: { person: Person }) {
  const followed = useAppStore((s) => s.followedIds.includes(person.id));
  const toggleFollow = useAppStore((s) => s.toggleFollow);
  return (
    <Button
      variant={followed ? "default" : "outline"}
      className="flex-1 gap-1.5"
      onClick={() => {
        toggleFollow(person.id);
        toast.success(followed ? `Unfollowed ${person.name}` : `Connected with ${person.name}`);
      }}
    >
      <UserPlus className="w-4 h-4" />
      {followed ? "Connected" : "Connect"}
    </Button>
  );
}
