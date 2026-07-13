"use client";

import * as React from "react";
import { useAppStore } from "@/lib/store";
import { PEOPLE, FRIENDS } from "@/lib/seed-data";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { PresenceDot } from "@/components/shared";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, ShieldCheck, MessageCircle, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

// Curated auto-reply lines per person, so DMs feel alive even without a live peer.
const REPLY_LINES: Record<string, string[]> = {
  default: [
    "Hey! Thanks for reaching out — always good to connect over shared interests.",
    "Interesting. Tell me more about what you're building right now.",
    "That aligns with what I've been exploring lately. Want to hop on a quick call this week?",
    "Let me think on that and get back to you. In the meantime, have you seen the latest on this topic?",
  ],
};

function getPerson(id: string | null) {
  if (!id) return null;
  return (
    PEOPLE.find((p) => p.id === id) ??
    FRIENDS.find((f) => f.id === id) ??
    null
  );
}

export function DMDialog() {
  const dmTargetId = useAppStore((s) => s.dmTargetId);
  const openDM = useAppStore((s) => s.openDM);
  const threads = useAppStore((s) => s.dmThreads);
  const sendDM = useAppStore((s) => s.sendDM);
  const [input, setInput] = React.useState("");
  const [typing, setTyping] = React.useState(false);
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const replyTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const person = getPerson(dmTargetId);
  const messages = dmTargetId ? threads[dmTargetId] ?? [] : [];

  React.useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, typing, dmTargetId]);

  // Clean up any pending reply timer if dialog closes
  React.useEffect(() => {
    return () => {
      if (replyTimer.current) clearTimeout(replyTimer.current);
    };
  }, []);

  const handleSend = () => {
    if (!input.trim() || !dmTargetId || !person) return;
    sendDM(dmTargetId, input.trim());
    setInput("");
    // Simulate a contextual auto-reply (consent-based: only after the user speaks first)
    setTyping(true);
    const lines = REPLY_LINES[person.id] ?? REPLY_LINES.default;
    const reply = lines[Math.floor(Math.random() * lines.length)];
    replyTimer.current = setTimeout(() => {
      useAppStore.setState((s) => {
        const thread = s.dmThreads[dmTargetId] ?? [];
        const theirMsg = {
          id: `r${Date.now()}`,
          role: "them" as const,
          content: reply,
          timestamp: Date.now(),
        };
        return {
          dmThreads: { ...s.dmThreads, [dmTargetId]: [...thread, theirMsg] },
        };
      });
      setTyping(false);
    }, 1400 + Math.random() * 1200);
  };

  return (
    <AnimatePresence>
      {person && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-background/80 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => openDM(null)}
        >
          <motion.div
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 280, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-[80vh] w-full max-w-md flex-col overflow-hidden rounded-t-2xl border border-border/60 bg-card shadow-2xl sm:rounded-2xl"
          >
            {/* Header */}
            <div className="flex items-center gap-3 border-b border-border/60 p-3">
              <div className="relative">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={person.avatar} alt={person.name} />
                  <AvatarFallback>{person.name[0]}</AvatarFallback>
                </Avatar>
                {("online" in person && (person as any).online) && (
                  <span className="absolute -bottom-0.5 -right-0.5">
                    <PresenceDot status={(person as any).presence ?? "online"} />
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{person.name}</p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {("role" in person && person.role) ?? person.handle}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => openDM(null)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>

            {/* Consent banner */}
            <div className="flex items-center gap-2 border-b border-border/60 bg-primary/5 px-3 py-2">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-primary" />
              <p className="text-[11px] text-muted-foreground">
                Private &amp; consent-based. Stored locally on your device.
              </p>
            </div>

            {/* Messages */}
            <ScrollArea className="flex-1" ref={scrollRef as any}>
              <div className="space-y-3 p-4">
                {messages.length === 0 && (
                  <div className="flex flex-col items-center py-10 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <MessageCircle className="w-6 h-6" />
                    </div>
                    <p className="mt-3 text-sm font-medium">
                      Start a conversation with {person.name.split(" ")[0]}
                    </p>
                    <p className="mt-1 max-w-xs text-[11px] text-muted-foreground">
                      Be respectful. Eks moderates for quality. You both consented
                      to connect.
                    </p>
                  </div>
                )}
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={cn(
                      "flex",
                      m.role === "user" ? "justify-end" : "justify-start"
                    )}
                  >
                    <div
                      className={cn(
                        "max-w-[80%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed",
                        m.role === "user"
                          ? "rounded-tr-sm bg-primary text-primary-foreground"
                          : m.role === "system"
                          ? "rounded-md bg-muted/60 text-[11px] italic text-muted-foreground"
                          : "rounded-tl-sm bg-muted text-foreground"
                      )}
                    >
                      {m.content}
                    </div>
                  </div>
                ))}
                {typing && (
                  <div className="flex justify-start">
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
            {messages.length <= 1 && (
              <div className="border-t border-border/60 px-3 pt-2">
                <p className="mb-1.5 flex items-center gap-1 text-[10px] font-medium text-muted-foreground">
                  <Sparkles className="h-3 w-3" /> Conversation starters
                </p>
                <div className="flex flex-wrap gap-1.5 pb-2">
                  {[
                    `Hi ${person.name.split(" ")[0]}! I saw we both care about ${("sharedInterests" in person && person.sharedInterests?.[0]) ?? "AI"}.`,
                    "Loved your recent activity — what are you working on?",
                    "Want to explore collaborating? I'll share more about my side.",
                  ].map((s) => (
                    <button
                      key={s}
                      onClick={() => setInput(s)}
                      className="rounded-full border border-border/60 bg-card/40 px-2.5 py-1 text-[11px] transition-colors hover:border-primary/40 hover:bg-primary/5"
                    >
                      {s.length > 42 ? s.slice(0, 40) + "…" : s}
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
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                placeholder={`Message ${person.name.split(" ")[0]}…`}
                className="flex-1"
              />
              <Button size="icon" onClick={handleSend} disabled={!input.trim()}>
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
