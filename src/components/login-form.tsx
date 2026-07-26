"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { signIn, useSession } from "next-auth/react";
import { toast } from "sonner";
import { Loader2, ShieldCheck, Sparkles, ArrowRight } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

/* ------------------------------------------------------------------ */
/* Brand logo                                                          */
/* ------------------------------------------------------------------ */

function BrandLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 30 30"
      className={className}
      role="img"
      aria-label="Eks Connect logo"
    >
      <defs>
        <linearGradient id="eks-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
        <linearGradient id="eks-mark" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ecfdf5" />
          <stop offset="100%" stopColor="#a7f3d0" />
        </linearGradient>
      </defs>
      <rect x="1.49" y="1.49" width="27.02" height="27.02" rx="6" fill="url(#eks-bg)" />
      <g>
        <path
          fill="url(#eks-mark)"
          d="M15.47,7.1l-1.3,1.85c-0.2,0.29-0.54,0.47-0.9,0.47h-7.1V7.09C6.16,7.1,15.47,7.1,15.47,7.1z"
        />
        <polygon fill="url(#eks-mark)" points="24.3,7.1 13.14,22.91 5.7,22.91 16.86,7.1" />
        <path
          fill="url(#eks-mark)"
          d="M14.53,22.91l1.31-1.86c0.2-0.29,0.54-0.47,0.9-0.47h7.09v2.33H14.53z"
        />
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

type UserType = "member" | "founder" | "investor" | "creator";

interface DemoAccount {
  id: string;
  email: string;
  name: string | null;
  userType: string | null;
  handle: string | null;
}

const USER_TYPE_LABELS: Record<UserType, string> = {
  member: "Member",
  founder: "Founder",
  investor: "Investor",
  creator: "Creator",
};

const USER_TYPE_DESCRIPTIONS: Record<UserType, string> = {
  member: "Everyday user — explore interests, make friends.",
  founder: "Building a startup — find cofounders & investors.",
  investor: "Back founders — deal flow & mentoring.",
  creator: "Streamer & educator — broadcast your craft.",
};

const INTENTIONS = [
  "Find a co-founder",
  "Raise funding",
  "Hire talent",
  "Find a job",
  "Mentor others",
  "Build community",
  "Discover creators",
  "Learn new skills",
  "Find investment opportunities",
  "Share my work",
];

const ADMIN_EMAIL = "ekontetevi@gmail.com";

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

export function LoginForm() {
  const router = useRouter();
  const { data: session, status } = useSession();

  // Redirect authenticated users away from /login.
  React.useEffect(() => {
    if (status === "authenticated" && session) {
      router.replace("/");
    }
  }, [status, session, router]);

  /* --- Sign-in state --- */
  const [signInEmail, setSignInEmail] = React.useState("");
  const [signInPassword, setSignInPassword] = React.useState("");
  const [signingIn, setSigningIn] = React.useState(false);

  /* --- Waitlist state --- */
  const [wlEmail, setWlEmail] = React.useState("");
  const [wlName, setWlName] = React.useState("");
  const [wlUserType, setWlUserType] = React.useState<UserType>("member");
  const [wlIntentions, setWlIntentions] = React.useState<string[]>([]);
  const [submitting, setSubmitting] = React.useState(false);
  const [waitlisted, setWaitlisted] = React.useState(false);

  /* --- Demo accounts --- */
  const [demos, setDemos] = React.useState<DemoAccount[]>([]);
  const [demoLoading, setDemoLoading] = React.useState(true);

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/auth/demo", { cache: "no-store" });
        const json = await res.json();
        if (!cancelled && Array.isArray(json.demos)) {
          setDemos(json.demos);
        }
      } catch {
        // Network or server error — keep empty demo list, quick-login still
        // works via hardcoded <type>@demo.eksconnect.app addresses.
      } finally {
        if (!cancelled) setDemoLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  /* --- Handlers --- */

  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    if (!signInEmail || !signInPassword) {
      toast.error("Please enter your email and password.");
      return;
    }
    setSigningIn(true);
    try {
      const res = await signIn("credentials", {
        email: signInEmail,
        password: signInPassword,
        redirect: false,
      });
      if (!res || res.error) {
        toast.error("Invalid email or password.");
      } else if (res.ok) {
        toast.success("Welcome back!");
        router.push("/");
      } else {
        toast.error("Sign-in failed. Please try again.");
      }
    } catch (err) {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSigningIn(false);
    }
  }

  async function handleDemoLogin(email: string, label: string) {
    setSigningIn(true);
    try {
      const res = await signIn("credentials", {
        email,
        password: "demo1234",
        redirect: false,
      });
      if (!res || res.error) {
        toast.error(`Could not sign in as ${label}.`);
      } else if (res.ok) {
        toast.success(`Signed in as ${label}.`);
        router.push("/");
      } else {
        toast.error("Demo sign-in failed.");
      }
    } catch {
      toast.error("Something went wrong.");
    } finally {
      setSigningIn(false);
    }
  }

  function toggleIntention(value: string) {
    setWlIntentions((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value],
    );
  }

  async function handleWaitlist(e: React.FormEvent) {
    e.preventDefault();
    if (!wlEmail) {
      toast.error("Please enter your email.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: wlEmail,
          name: wlName || undefined,
          userType: wlUserType,
          intentions: wlIntentions,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Could not join waitlist.");
        return;
      }
      setWaitlisted(true);
      toast.success(json.message || "You're on the waitlist!");
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function fillAdmin() {
    setSignInEmail(ADMIN_EMAIL);
    setSignInPassword("");
    toast.info("Admin email filled in. Enter your password to continue.");
  }

  /* --- Render --- */

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0a0f0d]">
        <Loader2 className="size-6 animate-spin text-emerald-500" />
      </div>
    );
  }

  if (status === "authenticated") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0a0f0d] text-emerald-100">
        <div className="flex items-center gap-2 text-sm">
          <Loader2 className="size-4 animate-spin" />
          Redirecting…
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0a0f0d] text-emerald-50">
      {/* Gradient accents */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          background:
            "radial-gradient(60% 50% at 20% 0%, rgba(16,185,129,0.18) 0%, rgba(10,15,13,0) 60%), radial-gradient(50% 50% at 100% 100%, rgba(5,150,105,0.16) 0%, rgba(10,15,13,0) 60%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 left-1/2 size-[36rem] -translate-x-1/2 rounded-full opacity-20 blur-3xl"
        style={{ background: "radial-gradient(closest-side, #10b981, transparent)" }}
      />

      <main className="relative z-10 mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-4 py-10 sm:max-w-lg">
        {/* Brand */}
        <div className="mb-6 flex flex-col items-center gap-3 text-center">
          <div className="flex items-center gap-3">
            <BrandLogo className="size-10 drop-shadow-[0_4px_18px_rgba(16,185,129,0.45)]" />
            <div className="text-left">
              <p className="text-lg font-semibold leading-none tracking-tight">
                Eks Connect
              </p>
              <p className="mt-1 text-xs text-emerald-300/70">
                AI Relationship &amp; Opportunity Discovery
              </p>
            </div>
          </div>
          <p className="max-w-sm text-sm text-emerald-100/60">
            Privacy-first. Permission-based. Local-first. Never surveillance.
          </p>
        </div>

        {/* Glass card */}
        <Card
          className={cn(
            "w-full border-emerald-500/15 bg-white/[0.04] p-0 backdrop-blur-xl",
            "shadow-[0_20px_70px_-20px_rgba(16,185,129,0.25)]",
            "sm:p-0",
          )}
        >
          <CardHeader className="px-6 pt-6 pb-0">
            <CardTitle className="text-xl text-emerald-50">
              Welcome
            </CardTitle>
            <CardDescription className="text-emerald-200/60">
              Sign in to your account or join the waitlist for early access.
            </CardDescription>
          </CardHeader>

          <CardContent className="px-6 pb-6 pt-4">
            <Tabs defaultValue="signin" className="w-full">
              <TabsList className="grid w-full grid-cols-2 bg-emerald-950/40">
                <TabsTrigger
                  value="signin"
                  className="data-[state=active]:bg-emerald-500/15 data-[state=active]:text-emerald-200"
                >
                  Sign in
                </TabsTrigger>
                <TabsTrigger
                  value="waitlist"
                  className="data-[state=active]:bg-emerald-500/15 data-[state=active]:text-emerald-200"
                >
                  Join waitlist
                </TabsTrigger>
              </TabsList>

              {/* ---------- Sign in ---------- */}
              <TabsContent value="signin" className="mt-4">
                <form onSubmit={handleSignIn} className="flex flex-col gap-4">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="signin-email" className="text-emerald-100/80">
                      Email
                    </Label>
                    <Input
                      id="signin-email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={signInEmail}
                      onChange={(e) => setSignInEmail(e.target.value)}
                      className="bg-emerald-950/30 border-emerald-500/20 text-emerald-50 placeholder:text-emerald-100/30"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="signin-password" className="text-emerald-100/80">
                      Password
                    </Label>
                    <Input
                      id="signin-password"
                      type="password"
                      autoComplete="current-password"
                      placeholder="••••••••"
                      value={signInPassword}
                      onChange={(e) => setSignInPassword(e.target.value)}
                      className="bg-emerald-950/30 border-emerald-500/20 text-emerald-50 placeholder:text-emerald-100/30"
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={signingIn}
                    className="mt-2 w-full bg-emerald-500 text-emerald-950 hover:bg-emerald-400"
                  >
                    {signingIn ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <>
                        Sign in
                        <ArrowRight className="size-4" />
                      </>
                    )}
                  </Button>
                </form>

                <div className="mt-4 flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={fillAdmin}
                    className="inline-flex items-center gap-1.5 text-emerald-300/70 transition hover:text-emerald-200"
                  >
                    <ShieldCheck className="size-3.5" />
                    Admin login
                  </button>
                  <span className="text-emerald-100/40">
                    Forgot password? Contact admin.
                  </span>
                </div>
              </TabsContent>

              {/* ---------- Join waitlist ---------- */}
              <TabsContent value="waitlist" className="mt-4">
                {waitlisted ? (
                  <div className="flex flex-col items-center gap-3 rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-6 text-center">
                    <div className="flex size-10 items-center justify-center rounded-full bg-emerald-500/15">
                      <Sparkles className="size-5 text-emerald-300" />
                    </div>
                    <p className="text-base font-medium text-emerald-50">
                      You&apos;re on the waitlist!
                    </p>
                    <p className="text-sm text-emerald-100/60">
                      We&apos;ll email you at{" "}
                      <span className="font-medium text-emerald-200">
                        {wlEmail}
                      </span>{" "}
                      when your account is approved.
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setWaitlisted(false);
                        setWlEmail("");
                        setWlName("");
                        setWlIntentions([]);
                        setWlUserType("member");
                      }}
                      className="mt-1 border-emerald-500/30 bg-transparent text-emerald-100 hover:bg-emerald-500/10"
                    >
                      Add another email
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleWaitlist} className="flex flex-col gap-4">
                    <div className="flex flex-col gap-2">
                      <Label htmlFor="wl-email" className="text-emerald-100/80">
                        Email <span className="text-emerald-400">*</span>
                      </Label>
                      <Input
                        id="wl-email"
                        type="email"
                        required
                        placeholder="you@example.com"
                        value={wlEmail}
                        onChange={(e) => setWlEmail(e.target.value)}
                        className="bg-emerald-950/30 border-emerald-500/20 text-emerald-50 placeholder:text-emerald-100/30"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label htmlFor="wl-name" className="text-emerald-100/80">
                        Name (optional)
                      </Label>
                      <Input
                        id="wl-name"
                        type="text"
                        placeholder="Your name"
                        value={wlName}
                        onChange={(e) => setWlName(e.target.value)}
                        className="bg-emerald-950/30 border-emerald-500/20 text-emerald-50 placeholder:text-emerald-100/30"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label className="text-emerald-100/80">I am a…</Label>
                      <Select
                        value={wlUserType}
                        onValueChange={(v) => setWlUserType(v as UserType)}
                      >
                        <SelectTrigger className="w-full bg-emerald-950/30 border-emerald-500/20 text-emerald-50">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="border-emerald-500/20 bg-[#0c1411] text-emerald-50">
                          {(Object.keys(USER_TYPE_LABELS) as UserType[]).map(
                            (t) => (
                              <SelectItem
                                key={t}
                                value={t}
                                className="focus:bg-emerald-500/15 focus:text-emerald-100"
                              >
                                <div className="flex flex-col">
                                  <span className="font-medium">
                                    {USER_TYPE_LABELS[t]}
                                  </span>
                                  <span className="text-[11px] text-emerald-300/60">
                                    {USER_TYPE_DESCRIPTIONS[t]}
                                  </span>
                                </div>
                              </SelectItem>
                            ),
                          )}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label className="text-emerald-100/80">
                        Intentions (pick any)
                      </Label>
                      <div className="flex flex-wrap gap-2">
                        {INTENTIONS.map((it) => {
                          const active = wlIntentions.includes(it);
                          return (
                            <Badge
                              key={it}
                              variant="outline"
                              asChild
                            >
                              <button
                                type="button"
                                onClick={() => toggleIntention(it)}
                                className={cn(
                                  "cursor-pointer select-none px-2.5 py-1 text-xs transition",
                                  active
                                    ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-100"
                                    : "border-emerald-500/20 bg-emerald-950/20 text-emerald-100/60 hover:border-emerald-400/40 hover:text-emerald-100",
                                )}
                              >
                                {it}
                              </button>
                            </Badge>
                          );
                        })}
                      </div>
                    </div>
                    <Button
                      type="submit"
                      disabled={submitting}
                      className="mt-2 w-full bg-emerald-500 text-emerald-950 hover:bg-emerald-400"
                    >
                      {submitting ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <>
                          Join the waitlist
                          <ArrowRight className="size-4" />
                        </>
                      )}
                    </Button>
                  </form>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Demo quick-login */}
        <div className="mt-6 w-full">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-emerald-300/60">
              Quick demo login
            </p>
            <span className="text-[11px] text-emerald-100/40">
              password: demo1234
            </span>
          </div>

          {demoLoading ? (
            <div className="flex items-center justify-center gap-2 rounded-lg border border-emerald-500/15 bg-white/[0.03] px-4 py-3 text-xs text-emerald-100/50">
              <Loader2 className="size-3.5 animate-spin" />
              Loading demo accounts…
            </div>
          ) : demos.length > 0 ? (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {demos.map((d) => {
                const label =
                  USER_TYPE_LABELS[d.userType as UserType] ||
                  d.userType ||
                  "Demo";
                return (
                  <button
                    key={d.id}
                    type="button"
                    disabled={signingIn}
                    onClick={() => handleDemoLogin(d.email, label)}
                    className={cn(
                      "group flex flex-col items-start gap-1 rounded-lg border border-emerald-500/15 bg-white/[0.03] px-3 py-2.5 text-left transition",
                      "hover:border-emerald-400/40 hover:bg-emerald-500/10",
                      "disabled:cursor-not-allowed disabled:opacity-60",
                    )}
                  >
                    <span className="text-sm font-medium text-emerald-100">
                      {label}
                    </span>
                    <span className="line-clamp-1 text-[11px] text-emerald-100/50">
                      {d.name || d.email}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(Object.keys(USER_TYPE_LABELS) as UserType[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  disabled={signingIn}
                  onClick={() =>
                    handleDemoLogin(`${t}@demo.eksconnect.app`, USER_TYPE_LABELS[t])
                  }
                  className={cn(
                    "group flex flex-col items-start gap-1 rounded-lg border border-emerald-500/15 bg-white/[0.03] px-3 py-2.5 text-left transition",
                    "hover:border-emerald-400/40 hover:bg-emerald-500/10",
                    "disabled:cursor-not-allowed disabled:opacity-60",
                  )}
                >
                  <span className="text-sm font-medium text-emerald-100">
                    {USER_TYPE_LABELS[t]}
                  </span>
                  <span className="text-[11px] text-emerald-100/50">
                    {t}@demo.eksconnect.app
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <p className="mt-6 text-center text-[11px] text-emerald-100/40">
          By continuing you agree to Eks Connect&apos;s privacy-first terms.
          Your data stays yours.
        </p>
      </main>
    </div>
  );
}
