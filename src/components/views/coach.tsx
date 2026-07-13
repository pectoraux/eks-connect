"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/lib/store";
import { INTEREST_GRAPH } from "@/lib/seed-data";
import { SectionHeader } from "@/components/shared";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  Sparkles,
  Send,
  Trash2,
  Plus,
  Target,
  Brain,
  Zap,
  Heart,
  Briefcase,
  Coins,
  Users,
  BookOpen,
  type LucideIcon,
} from "lucide-react";
import type { CoachMessage, RelationshipMode } from "@/lib/types";
import { RELATIONSHIP_MODES } from "@/lib/seed-data";

const SUGGESTIONS = [
  { icon: Briefcase, text: "I'm looking for a cofounder", mode: "Co-founder" as RelationshipMode },
  { icon: Zap, text: "I want remote work", mode: "Job Seeking" as RelationshipMode },
  { icon: Coins, text: "I want funding", mode: "Investing" as RelationshipMode },
  { icon: Users, text: "I want friends nearby", mode: "Friends" as RelationshipMode },
  { icon: BookOpen, text: "I want someone to practice French with", mode: "Study Partner" as RelationshipMode },
  { icon: Heart, text: "I want a relationship", mode: "Dating" as RelationshipMode },
];

const COACH_AVATAR =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#10b981'/><stop offset='1' stop-color='#0d9488'/></linearGradient></defs><rect width='80' height='80' rx='20' fill='url(%23g)'/><path d='M40 22c-9 0-16 7-16 16 0 7 4 12 10 14v6l10-5c7-2 12-8 12-15 0-9-7-16-16-16z' fill='white' fill-opacity='0.95'/><circle cx='34' cy='38' r='2' fill='%2310b981'/><circle cx='46' cy='38' r='2' fill='%2310b981'/></svg>"
  );

export function CoachView() {
  const messages = useAppStore((s) => s.coachMessages);
  const addMessage = useAppStore((s) => s.addCoachMessage);
  const clearCoach = useAppStore((s) => s.clearCoach);
  const goals = useAppStore((s) => s.goals);
  const relationshipModes = useAppStore((s) => s.relationshipModes);
  const [input, setInput] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [showGoals, setShowGoals] = React.useState(false);
  const scrollRef = React.useRef<HTMLDivElement>(null);

  const topInterests = INTEREST_GRAPH.slice(0, 6).map((i) => i.name);
  const activeGoals = goals.filter((g) => g.active).map((g) => g.text);

  React.useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  const send = async (text: string) => {
    if (!text.trim() || loading) return;
    const userMsg: CoachMessage = {
      id: `u${Date.now()}`,
      role: "user",
      content: text.trim(),
      timestamp: new Date().toISOString(),
    };
    addMessage(userMsg);
    setInput("");
    setLoading(true);
    try {
      const history = messages.slice(-12).map((m) => ({ role: m.role, content: m.content }));
      const res = await fetch("/api/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMsg.content,
          history,
          interests: topInterests,
          goals: activeGoals,
          modes: relationshipModes,
        }),
      });
      const data = await res.json();
      addMessage({
        id: `a${Date.now()}`,
        role: "assistant",
        content: data.reply || "I'm here — could you rephrase that?",
        timestamp: new Date().toISOString(),
      });
    } catch {
      addMessage({
        id: `a${Date.now()}`,
        role: "assistant",
        content:
          "I'm having trouble reaching the AI service right now. Your interest graph and goals are still saved locally — try again in a moment.",
        timestamp: new Date().toISOString(),
      });
    } finally {
      setLoading(false);
    }
  };

  const empty = messages.length === 0;

  return (
    <div className="flex h-[calc(100vh-9rem)] flex-col lg:h-[calc(100vh-7rem)]">
      <SectionHeader
        title="Your AI coach — Eks"
        subtitle="Knows your interest graph, goals, and intentions. Privacy-first."
        icon={<Sparkles className="w-4 h-4" />}
        action={
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="gap-1.5" onClick={() => setShowGoals((v) => !v)}>
              <Target className="w-3.5 h-3.5" /> Goals
            </Button>
            {messages.length > 0 && (
              <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground" onClick={clearCoach}>
                <Trash2 className="w-3.5 h-3.5" /> Clear
              </Button>
            )}
          </div>
        }
      />

      <div className="grid flex-1 gap-4 overflow-hidden lg:grid-cols-4">
        {/* Chat */}
        <Card className="flex flex-col overflow-hidden border-border/50 bg-card/40 lg:col-span-3">
          <ScrollArea className="flex-1" ref={scrollRef as any}>
            <div className="space-y-4 p-4">
              {empty && (
                <div className="flex flex-col items-center py-8 text-center">
                  <Avatar className="h-16 w-16">
                    <AvatarImage src={COACH_AVATAR} alt="Eks" />
                    <AvatarFallback>E</AvatarFallback>
                  </Avatar>
                  <p className="mt-3 text-lg font-semibold">Hi, I&apos;m Eks 👋</p>
                  <p className="mt-1 max-w-md text-sm text-muted-foreground">
                    I&apos;ve been studying your interest graph — you&apos;re deep into AI agents, renewable
                    energy, and construction-tech. What would you like to discover today?
                  </p>
                </div>
              )}

              {messages.map((m) => (
                <MessageBubble key={m.id} message={m} />
              ))}

              {loading && (
                <div className="flex items-start gap-2.5">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={COACH_AVATAR} alt="Eks" />
                    <AvatarFallback>E</AvatarFallback>
                  </Avatar>
                  <div className="flex items-center gap-1 rounded-2xl rounded-tl-sm bg-muted px-4 py-3">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/60 [animation-delay:-0.3s]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/60 [animation-delay:-0.15s]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/60" />
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          {/* Suggestions */}
          {empty && (
            <div className="border-t border-border/60 p-3">
              <p className="mb-2 px-1 text-[11px] font-medium text-muted-foreground">Try asking</p>
              <div className="flex flex-wrap gap-1.5">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s.text}
                    onClick={() => send(s.text)}
                    className="flex items-center gap-1.5 rounded-full border border-border/60 bg-card/40 px-3 py-1.5 text-xs font-medium transition-all hover:border-primary/40 hover:bg-primary/5"
                  >
                    <s.icon className="w-3 h-3 text-primary" />
                    {s.text}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input */}
          <div className="flex items-center gap-2 border-t border-border/60 p-3">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send(input)}
              placeholder="Ask Eks anything…"
              className="flex-1"
              disabled={loading}
            />
            <Button size="icon" onClick={() => send(input)} disabled={!input.trim() || loading}>
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </Card>

        {/* Context sidebar */}
        <div className="hidden flex-col gap-4 overflow-y-auto lg:flex scrollbar-thin">
          <AnimatePresence>
            {showGoals ? (
              <GoalsPanel onClose={() => setShowGoals(false)} />
            ) : null}
          </AnimatePresence>
          <Card className="border-border/50 bg-card/40 p-4">
            <div className="flex items-center gap-2">
              <Brain className="w-4 h-4 text-primary" />
              <p className="text-sm font-semibold">What Eks knows</p>
            </div>
            <div className="mt-3 space-y-3">
              <div>
                <p className="text-[11px] font-medium text-muted-foreground">Top interests</p>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {topInterests.map((i) => (
                    <Badge key={i} variant="outline" className="text-[9px]">{i}</Badge>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-[11px] font-medium text-muted-foreground">Active goals</p>
                <div className="mt-1.5 space-y-1">
                  {activeGoals.length === 0 ? (
                    <p className="text-[11px] text-muted-foreground/60">None active</p>
                  ) : (
                    activeGoals.map((g) => (
                      <p key={g} className="flex items-start gap-1.5 text-[11px]">
                        <Target className="mt-0.5 w-3 h-3 shrink-0 text-primary" />
                        {g}
                      </p>
                    ))
                  )}
                </div>
              </div>
              <div>
                <p className="text-[11px] font-medium text-muted-foreground">Intentions</p>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {relationshipModes.map((m) => (
                    <Badge key={m} variant="outline" className="text-[9px]">{m}</Badge>
                  ))}
                </div>
              </div>
            </div>
          </Card>
          <Card className="border-primary/20 bg-primary/5 p-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" />
              <p className="text-sm font-semibold text-primary">Always private</p>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
              Eks only uses your local interest graph — never raw browsing history. Conversations
              aren&apos;t stored on our servers. You can clear this chat anytime.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

function MessageBubble({ message }: { message: CoachMessage }) {
  const isUser = message.role === "user";
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn("flex items-start gap-2.5", isUser && "flex-row-reverse")}
    >
      <Avatar className="h-8 w-8">
        {isUser ? (
          <AvatarFallback className="bg-muted text-xs">You</AvatarFallback>
        ) : (
          <>
            <AvatarImage src={COACH_AVATAR} alt="Eks" />
            <AvatarFallback>E</AvatarFallback>
          </>
        )}
      </Avatar>
      <div
        className={cn(
          "max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
          isUser
            ? "rounded-tr-sm bg-primary text-primary-foreground"
            : "rounded-tl-sm bg-muted text-foreground"
        )}
      >
        <p className="whitespace-pre-wrap">{message.content}</p>
      </div>
    </motion.div>
  );
}

function GoalsPanel({ onClose }: { onClose: () => void }) {
  const goals = useAppStore((s) => s.goals);
  const toggleGoal = useAppStore((s) => s.toggleGoal);
  const addGoal = useAppStore((s) => s.addGoal);
  const removeGoal = useAppStore((s) => s.removeGoal);
  const [text, setText] = React.useState("");
  const [mode, setMode] = React.useState<RelationshipMode>("Networking");

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
    >
      <Card className="border-border/50 bg-card/40 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-primary" />
            <p className="text-sm font-semibold">Your goals</p>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose} className="h-7 text-xs">Hide</Button>
        </div>
        <div className="mt-3 space-y-1.5">
          {goals.map((g) => (
            <div key={g.id} className="flex items-center gap-2 rounded-lg border border-border/50 bg-card/30 p-2">
              <button
                onClick={() => toggleGoal(g.id)}
                className={cn(
                  "flex h-4 w-4 items-center justify-center rounded border",
                  g.active ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/40"
                )}
              >
                {g.active && <Sparkles className="w-2.5 h-2.5" />}
              </button>
              <span className={cn("flex-1 text-xs", !g.active && "text-muted-foreground line-through")}>{g.text}</span>
              <Badge variant="outline" className="text-[9px]">{g.mode}</Badge>
              <button onClick={() => removeGoal(g.id)} className="text-muted-foreground hover:text-rose-400">
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
        <div className="mt-3 space-y-2">
          <Input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={`Describe your goal (or leave blank to use "${mode}")…`}
            className="h-8 text-xs"
          />
          <div className="flex gap-1.5">
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as RelationshipMode)}
              className="h-8 flex-1 rounded-md border border-input bg-background px-2 text-xs"
            >
              {RELATIONSHIP_MODES.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            <Button
              size="sm"
              className="h-8 gap-1"
              onClick={() => {
                const finalText = text.trim() || defaultGoalText(mode);
                addGoal(finalText, mode);
                setText("");
              }}
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </Button>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

/** Generate a sensible default goal text from a relationship mode. */
function defaultGoalText(mode: RelationshipMode): string {
  const map: Partial<Record<RelationshipMode, string>> = {
    Friends: "I want to find friends nearby who share my interests",
    Dating: "I'm looking for a relationship",
    Networking: "I want to grow my professional network",
    "Co-founder": "I'm looking for a cofounder",
    Mentor: "I want to find a mentor",
    Mentorship: "I want to mentor someone",
    Hiring: "I want to hire someone",
    "Job Seeking": "I want to find remote work",
    Freelancing: "I want freelance clients",
    Investing: "I want to connect with investors",
    "Invest in Founders": "I want to invest in founders",
    Learning: "I want to learn something new",
    "Study Partner": "I want a study partner",
    Gaming: "I want gaming friends",
    Travel: "I want a travel buddy",
    "Local Community": "I want to connect with my local community",
  };
  return map[mode] ?? `I want to ${mode.toLowerCase()}`;
}
