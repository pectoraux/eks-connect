// Shared privacy engine — pure TS, no browser APIs. Used by the extension
// service worker AND importable by the web app's Privacy dashboard.
// This is the single source of truth for sensitive-site detection.

export type Sensitivity = "safe" | "sensitive" | "private";
export type RuleLevel = "always-private" | "always-public" | "ask";

export interface DomainRule {
  domain: string;
  level: RuleLevel;
  isWildcard: boolean;
  category?: string;
}

// Categories that are NEVER shared — even if the user tries to override.
export const SENSITIVE_CATEGORIES = [
  "Adult / NSFW",
  "Banking & Finance",
  "Medical & Health",
  "Government Services",
  "Email & Communication",
  "Cloud Storage",
  "Password Managers",
  "HR / Company Internal",
  "Legal Services",
  "Cryptocurrency Wallets",
];

// Pattern-based sensitive-site detection. Matches domain against known patterns.
// Returns "private" for hard-blocked categories, "sensitive" for soft, "safe" otherwise.
const SENSITIVE_PATTERNS: { pattern: RegExp; category: string; hard: boolean }[] = [
  // Banking & finance
  { pattern: /(^|\.)(bank|banque|banc|chase|wellsfargo|citi|hsbc|barclays|standardchartered|ecobank|absa|zenith|gtbank|accessbank|ubagroup|firstbank)\./i, category: "Banking & Finance", hard: true },
  { pattern: /\.(bank|finance|loan|credit|payday)\./i, category: "Banking & Finance", hard: true },
  { pattern: /(paypal|paystack|flutterwave|stripe|wise|revolut|monzo|nerdwallet|mint\.intuit)\./i, category: "Banking & Finance", hard: true },
  // Medical
  { pattern: /(^|\.)(hospital|clinic|health|medical|nhs|mayoclinic|webmd|cdc|who\.int)\./i, category: "Medical & Health", hard: true },
  { pattern: /\.(hospital|clinic|health)\.(org|com|net)/i, category: "Medical & Health", hard: true },
  // Government
  { pattern: /(^|\.)gov\./i, category: "Government Services", hard: true },
  { pattern: /\.(gov|gov\.uk|gov\.gh|gov\.ng|gov\.za|gov\.ke)$/i, category: "Government Services", hard: true },
  // Email
  { pattern: /(mail\.google|outlook\.live|outlook\.office|proton\.me|protonmail|icloud\.com\/mail|yahoomail|mail\.yahoo|zoho\.mail|tutanota)\./i, category: "Email & Communication", hard: true },
  { pattern: /(^|\.)(gmail|outlook|yahoo|mail|inbox)\./i, category: "Email & Communication", hard: true },
  // Cloud storage
  { pattern: /(drive\.google|docs\.google|onedrive\.live|dropbox|box\.com|icloud)\./i, category: "Cloud Storage", hard: true },
  // Password managers
  { pattern: /(lastpass|1password|bitwarden|dashlane|keeper|nordpass)\./i, category: "Password Managers", hard: true },
  // HR / internal
  { pattern: /(workday|bamboohr|greenhouse|lever|namely|adp\.com|paychex|sap\.com|successfactors|internal|intranet|vpn)\./i, category: "HR / Company Internal", hard: true },
  // Legal
  { pattern: /(^|\.)(legal|attorney|lawfirm|justia)\./i, category: "Legal Services", hard: false },
  // Crypto wallets
  { pattern: /(metamask|ledger|trezor|coinbase\.com|wallet\.coinbase|binance|kraken|exodus|phantom|solflare)\./i, category: "Cryptocurrency Wallets", hard: true },
  // Adult / NSFW
  { pattern: /(pornhub|xvideos|xnxx|onlyfans|redtube|youporn|brazzers|xhamster|stripchat|chaturbate)\./i, category: "Adult / NSFW", hard: true },
];

// Domains commonly considered "public" reference content
const PUBLIC_REFERENCE = [
  "wikipedia.org",
  "youtube.com",
  "medium.com",
  "dev.to",
  "stackoverflow.com",
  "github.com",
  "arxiv.org",
  "reddit.com",
];

export function classifyDomain(domain: string): { sensitivity: Sensitivity; category?: string } {
  const lower = domain.toLowerCase();
  for (const { pattern, category, hard } of SENSITIVE_PATTERNS) {
    if (pattern.test(lower)) {
      return { sensitivity: hard ? "private" : "sensitive", category };
    }
  }
  return { sensitivity: "safe" };
}

/** Match a domain against a (possibly wildcard) rule. */
export function matchRule(domain: string, ruleDomain: string, isWildcard: boolean): boolean {
  const d = domain.toLowerCase();
  const r = ruleDomain.toLowerCase();
  if (isWildcard) {
    // *.bank.com matches "xyz.bank.com" and "bank.com"
    const base = r.replace(/^\*\./, "");
    return d === base || d.endsWith("." + base);
  }
  return d === r || d.endsWith("." + r);
}

/** Find the applicable user rule for a domain (first match wins). */
export function findApplicableRule(domain: string, rules: DomainRule[]): DomainRule | null {
  for (const rule of rules) {
    if (matchRule(domain, rule.domain, rule.isWildcard)) return rule;
  }
  return null;
}

/**
 * Final decision: should this page be shared/analyzed?
 * Returns the effective sensitivity + whether sharing is allowed.
 */
export function decideVisibility(
  domain: string,
  rules: DomainRule[]
): { sensitivity: Sensitivity; category?: string; shareable: boolean; reason: string } {
  const { sensitivity, category } = classifyDomain(domain);
  // Hard-blocked categories are NEVER shareable, regardless of user rules
  if (sensitivity === "private") {
    return { sensitivity, category, shareable: false, reason: `Auto-blocked: ${category}` };
  }
  // Check user rules
  const rule = findApplicableRule(domain, rules);
  if (rule) {
    if (rule.level === "always-private")
      return { sensitivity: "private", category: rule.category, shareable: false, reason: `User rule: always private` };
    if (rule.level === "always-public")
      return { sensitivity: "safe", category: rule.category, shareable: true, reason: `User rule: always public` };
    // "ask" — leave shareable but flag
    return { sensitivity: "sensitive", category: rule.category, shareable: false, reason: `User rule: ask each time` };
  }
  return { sensitivity, category, shareable: sensitivity !== "private", reason: "Default" };
}

/** Extract the registrable domain from a full URL. */
export function getDomain(url: string): string {
  try {
    const u = new URL(url);
    return u.hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

export function isPublicReference(domain: string): boolean {
  return PUBLIC_REFERENCE.some((d) => domain === d || domain.endsWith("." + d));
}
