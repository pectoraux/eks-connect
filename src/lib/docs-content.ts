// Comprehensive documentation for Eks Connect — structured for in-app rendering.
// Each guide covers features with What / Why / How.

export interface DocFeature {
  title: string;
  what: string;
  why: string;
  how: string[];
  tip?: string;
}

export interface DocSection {
  heading: string;
  features: DocFeature[];
}

export interface DocGuide {
  id: string;
  title: string;
  subtitle: string;
  audience: string;
  icon: string;
  accent: string;
  intro: string;
  sections: DocSection[];
}

export const DOC_GUIDES: DocGuide[] = [
  // ===========================================================================
  // 1. MEMBER GUIDE
  // ===========================================================================
  {
    id: "member",
    title: "Member Guide",
    subtitle: "Everything an everyday user needs to get the most out of Eks Connect",
    audience: "New & everyday users",
    icon: "user",
    accent: "text-emerald-400",
    intro:
      "Eks Connect is a privacy-first AI companion that turns your browsing into an evolving interest graph — so you can discover people, communities, and opportunities aligned with who you actually are. Nothing is collected without your explicit consent. This guide covers every feature you'll touch.",
    sections: [
      {
        heading: "Getting started",
        features: [
          {
            title: "Onboarding & consent",
            what: "A 5-step welcome flow: Welcome → Permissions → Intentions → Goals → Ready. You grant granular permissions, pick relationship intentions, and activate goals before entering the app.",
            why: "Privacy is a first-class feature, not a setting buried in a menu. You decide exactly what Eks can analyze — and you can change it anytime. This consent-first design is what makes Eks safe to use.",
            how: [
              "Click 'Continue' through each step.",
              "On Permissions, use 'Recommended (privacy-safe)' to enable safe defaults, or toggle each of the 10 permissions individually. Sensitive ones (search queries, open tabs, live browsing) are off by default.",
              "On Intentions, tap one or more relationship modes (Friends, Networking, Dating, Learning, etc.). These shape every recommendation.",
              "On Goals, check the goals that fit right now (e.g. 'I want friends nearby'). Your AI coach uses these.",
              "Click 'Enter Eks Connect'. You can redo any of this later from Privacy.",
            ],
            tip: "You don't need to enable everything. Eks works well with just URL + reading-time + embeddings enabled.",
          },
          {
            title: "Theme & appearance",
            what: "Switch between a dark and a light theme. The choice persists across sessions.",
            why: "Different people and environments suit different themes. Dark reduces eye strain at night; light is clearer in bright daylight.",
            how: [
              "Desktop: click the sun/moon icon at the top of the sidebar.",
              "Mobile: click the sun/moon icon in the top bar, next to the menu button.",
              "The icon animates between a sun (light) and moon (dark).",
            ],
          },
          {
            title: "Navigation",
            what: "A persistent sidebar (desktop) or slide-out menu (mobile) with 9 sections: Home, Discover, Live Streams, Friends, Opportunities, AI Coach, Insights, Privacy, and Guides & Docs.",
            why: "One shared layout keeps every feature one click away and consistent across devices.",
            how: [
              "Desktop: the sidebar is always visible on the left.",
              "Mobile: tap the hamburger icon (top-right) to open the menu.",
              "Your presence and discoverable toggle live at the bottom of the sidebar.",
            ],
          },
        ],
      },
      {
        heading: "Your AI interest graph",
        features: [
          {
            title: "Interest graph",
            what: "An evolving profile of your interests (e.g. Artificial Intelligence ★★★★★, Construction Technology ★★★★☆) derived from the pages you visit — locally, with your permission.",
            why: "Instead of storing raw browsing history forever (a privacy and security risk), Eks builds a compact, AI-generated summary that captures who you are and where you're heading. This is what powers every match and recommendation.",
            how: [
              "Open Home — the Interest Graph card shows your top interests as bars with star ratings and trend arrows (rising/stable/falling).",
              "The width of each bar represents how much of your attention that interest gets.",
              "Trends update as your browsing evolves — no manual input needed.",
              "Tap 'Insights' (top-right of the card) for deeper analysis.",
            ],
            tip: "Disable 'Visited URLs' in Privacy to pause the graph from growing. It never shrinks automatically — you control it.",
          },
          {
            title: "Emerging interests",
            what: "A small list of interests that are rising fast this week, with growth percentages and what they relate to.",
            why: "Shows you where your attention is heading before it becomes dominant — useful for spotting a new hobby, career pivot, or learning topic early.",
            how: ["View on Home, in the 'Emerging interests' card (right column).", "Each entry shows the growth % and the related established interest."],
          },
          {
            title: "Recent activity",
            what: "A local-only list of recently visited pages, with reading time, sensitivity badge, and visibility level.",
            why: "Transparency: you can always see exactly what Eks has recorded. Sensitive pages (banking, email) are clearly marked and never shared.",
            how: ["Open Home → 'Recent activity' card (bottom-right).", "Pages marked '🔒 Private' are never shared with anyone.", "Tap 'Manage' to open Privacy and edit rules."],
          },
        ],
      },
      {
        heading: "Discovering people",
        features: [
          {
            title: "Match deck (swipe cards)",
            what: "A Tinder-style stack of people matched to your interest graph. Each card shows compatibility %, shared & complementary interests, and explainable reasons.",
            why: "Matchmaking on interests (not selfies) surfaces people you'd genuinely connect with. Compatibility is explained, not opaque.",
            how: [
              "Open Discover. The top card is your best match.",
              "Swipe right (or the heart button) to like; swipe left (or the X) to pass.",
              "Tap the chat icon to open a private message thread.",
              "Tap 'View profile' for full details.",
              "Use the filter chips at the top to filter by intention (Networking, Dating, Co-founder, etc.) or 'Online now'.",
            ],
            tip: "Each 'Why you match' reason is specific and references your actual activity — that's the explainability principle.",
          },
          {
            title: "All matches grid",
            what: "Below the deck, a full grid of everyone ranked by compatibility, with mini reasons and shared interests.",
            why: "Lets you browse everyone at once and revisit people you passed.",
            how: ["Scroll down on Discover.", "Tap any card to open the full profile.", "Liked people appear in the 'You liked' panel (right column)."],
          },
          {
            title: "Messaging (DMs)",
            what: "Private 1-on-1 chat with any matched person or friend. Consent-based, stored locally on your device.",
            why: "Connection requires conversation. DMs let you move from a match to a real relationship — without leaving the app or exposing your contact info.",
            how: [
              "From Discover: tap the chat icon on a swipe card, or 'Message' in a profile.",
              "From Friends: tap 'Message' on any friend card, or 'Chat' on a live-browsing entry.",
              "A chat modal opens. Use the conversation-starters to break the ice.",
              "Type and press Enter (or the send button). Your message appears instantly; a reply follows shortly.",
            ],
            tip: "DMs are stored locally and never uploaded. Clear them anytime from Privacy → My data → Clear history.",
          },
        ],
      },
      {
        heading: "Friends & your network",
        features: [
          {
            title: "Friend network",
            what: "Your approved connections, organized into groups (Close Friends, Work, Following). Each shows presence, current activity (if shared), and shared interests.",
            why: "A trusted network is the foundation of shared browsing and live features. Mutual consent is required before any activity is shared.",
            how: [
              "Open Friends → 'Friends' tab.",
              "Search by name or @handle, and filter by group.",
              "Tap 'Message' to DM, or 'Watch' to jump to live streams.",
              "'Add friend' (top-right) lets you connect by username, email, or QR.",
            ],
          },
          {
            title: "Live browsing feed",
            what: "A real-time feed of what your friends are currently reading/watching/researching — only what they've approved to share.",
            why: "Shared discovery is more useful than surveillance: you see what's worth seeing, and sensitive sites are always hidden.",
            how: [
              "Open Friends → 'Live browsing' tab.",
              "Each card shows a friend, their presence, and their current page (with visibility level).",
              "Tap 'Open' to open that page yourself, or 'Chat' to talk about it.",
            ],
            tip: "Friends only see your activity if you've enabled 'Live browsing with friends' AND set the page's visibility above Private. Sensitive sites are auto-blocked.",
          },
          {
            title: "Shared discovery",
            what: "An interest-overlap view showing what you and each friend both follow, plus recent discoveries — without exposing every page.",
            why: "Surfaces common ground for conversation and collaboration while preserving privacy.",
            how: ["Open Friends → 'Shared discovery' tab.", "See overlapping interests and each friend's recent public discoveries.", "The overlap map below shows how many friends share each of your interests."],
          },
        ],
      },
      {
        heading: "Privacy controls",
        features: [
          {
            title: "Permissions",
            what: "10 granular toggles controlling what Eks can collect: visited URLs, reading time, scroll, search queries, bookmarks, open tabs, share embeddings, discoverable, live browsing, nearby discovery.",
            why: "You should control your data. Every toggle is revocable instantly — turning one off means that data is never collected.",
            how: ["Open Privacy → 'Permissions' tab.", "Toggle any permission on/off. Changes take effect immediately.", "Green dot = on; grey = off."],
          },
          {
            title: "Private Mode",
            what: "A one-click toggle that pauses ALL sharing instantly. Friends see a generic 'Private session' status; no recommendations are generated from the session.",
            why: "Sometimes you want to browse privately without changing a dozen settings. Private Mode is the panic button.",
            how: [
              "Click the eye/shield icon in the sidebar footer ('Private Mode') or the top bar (mobile).",
              "Or toggle it from Privacy → quick controls.",
              "A red banner confirms it's active. Click again to resume.",
            ],
          },
          {
            title: "Domain privacy rules",
            what: "Per-site rules: always-private, always-public, or ask each time. Supports wildcards (e.g. *.bank.com).",
            why: "Some sites you always want private (your bank, email); some always public (Wikipedia, YouTube). Rules automate this so you don't have to decide each visit.",
            how: [
              "Open Privacy → 'Domains' tab.",
              "Enter a domain (e.g. notion.so or *.gov), choose a level, click 'Add'.",
              "Delete any rule with the trash icon.",
            ],
            tip: "Sensitive categories (banking, medical, email, government, NSFW) are auto-blocked and can't be overridden by accident.",
          },
          {
            title: "Data export & deletion",
            what: "Export your full profile as JSON, or delete everything (account, graph, permissions, chats) permanently.",
            why: "Your data is yours. Portability and the right to be forgotten are non-negotiable.",
            how: [
              "Open Privacy → 'My data' tab.",
              "'Export profile' downloads a JSON file of your permissions, rules, and metadata (no raw history is stored server-side).",
              "'Delete account' opens a confirmation dialog. This is irreversible.",
            ],
          },
        ],
      },
      {
        heading: "AI Coach",
        features: [
          {
            title: "Chat with Eks",
            what: "A conversational AI that knows your interest graph, active goals, and relationship modes. It gives personalized, actionable advice.",
            why: "Instead of you figuring out how to use all these features, Eks proactively suggests next steps: who to message, which opportunity to apply for, what to learn next.",
            how: [
              "Open AI Coach.",
              "Type a question, or tap a suggestion chip (e.g. 'I want funding').",
              "Eks responds in 2–5 seconds with concrete suggestions.",
              "Your conversation is stored locally; 'Clear' wipes it.",
            ],
            tip: "The right sidebar shows exactly what Eks knows about you — so its advice is never a black box.",
          },
          {
            title: "Goals management",
            what: "Add, activate, or remove goals like 'I want a cofounder' or 'I want to practice French'. Goals shape the coach's advice and your matches.",
            why: "Your intentions change over time. Updating goals keeps recommendations relevant.",
            how: ["In AI Coach, click 'Goals' (top-right).", "Toggle goals on/off, add new ones with a mode, or delete.", "Active goals appear in the coach's context sidebar."],
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // 2. FOUNDER & JOB SEEKER GUIDE
  // ===========================================================================
  {
    id: "founder",
    title: "Founder & Job Seeker Guide",
    subtitle: "Find co-founders, investors, talent, and work — powered by your interest graph",
    audience: "Entrepreneurs, founders, and people seeking work",
    icon: "rocket",
    accent: "text-amber-400",
    intro:
      "Eks Connect is built for builders. Your browsing-derived interest graph surfaces co-founders who complement you, investors whose thesis matches your space, and opportunities ranked to your trajectory. This guide covers every feature relevant to founding a company or finding work.",
    sections: [
      {
        heading: "Setting up for founder/job-seeker mode",
        features: [
          {
            title: "Choose the right intentions",
            what: "Select relationship modes that match your situation: Co-founder, Job Seeking, Freelancing, Investing (if you're seeking funding), or Hiring (if you're building a team).",
            why: "Intentions filter every match, opportunity, and coach suggestion. A founder seeking funding sees investors; a job seeker sees roles.",
            how: [
              "During onboarding, on the Intentions step, tap each relevant mode.",
              "Or later: open Discover and use the intention filter chips at the top.",
              "Toggle modes anytime — changes apply immediately.",
            ],
            tip: "Pick 'Co-founder' AND 'Investing' together if you're a founder raising — the first finds your team, the second finds your funders.",
          },
          {
            title: "Set founder-specific goals",
            what: "Goals like 'I'm looking for a technical co-founder', 'I want funding', or 'I want remote work' that the AI coach uses to tailor advice.",
            why: "Goals give the coach and matching engine a clear target, so suggestions become specific and actionable.",
            how: [
              "Open AI Coach → 'Goals' button (top-right).",
              "Activate the default founder goals, or add custom ones (e.g. 'I want to hire a designer').",
              "Choose the matching mode for each goal.",
            ],
          },
        ],
      },
      {
        heading: "Finding a co-founder",
        features: [
          {
            title: "Co-founder matching",
            what: "Discover surfaces people whose interests complement yours (you do AI; they do operations) and who are also in Co-founder mode.",
            why: "Co-founder fit is about complementary skills and shared vision, not just shared interests. Eks weighs both.",
            how: [
              "Open Discover, ensure 'Co-founder' is an active intention.",
              "Each card shows shared interests (vision alignment) AND complementary interests (skill fit).",
              "Read the 'Why you match' reasons — they reference your actual activity (e.g. 'You've spent 4+ hours researching construction-tech').",
              "Tap the chat icon to start a conversation; the AI coach can draft your intro.",
            ],
            tip: "Look for people whose complementary interests fill your gaps. A 94% match with complementary ops/supply-chain skills beats a 99% match who duplicates yours.",
          },
          {
            title: "Co-founder opportunities",
            what: "The Opportunities engine lists active 'Co-founder wanted' posts from founders in your network.",
            why: "Some founders post explicitly; matching these is faster than cold outreach.",
            how: ["Open Opportunities, filter by 'Co-founder'.", "Each shows match score, reasons, and compensation (equity/stipend).", "Tap 'Apply / Intro' to connect."],
          },
        ],
      },
      {
        heading: "Finding investors & funding",
        features: [
          {
            title: "Investor matching (Investing mode)",
            what: "Select 'Investing' as an intention to surface angel investors and VPs whose thesis matches your interest clusters.",
            why: "Investors specialize. Eks matches you to those funding your exact space (AI infra, climate, agri-tech) based on what you both read.",
            how: [
              "Open Discover, ensure 'Investing' is active (this means you're seeking investment).",
              "Investor cards show their thesis in the reasons (e.g. 'He funds climate and AI infrastructure — exactly your two top clusters').",
              "Check trust score and presence — 'available' investors are open to intros.",
              "Message them with a tailored intro (the coach can help draft it).",
            ],
            tip: "Investors in 'available' presence and with high trust scores are most likely to respond. Mention a shared interest in your first message.",
          },
          {
            title: "Funding opportunities",
            what: "Opportunities lists investor intros, accelerator programs, and scholarships ranked to your profile.",
            why: "A ranked funding pipeline beats scouring job boards. Each opportunity explains why it fits.",
            how: [
              "Open Opportunities, filter by 'Investor' or 'Accelerator' or 'Scholarship'.",
              "Each card shows match score, deadline, compensation, and AI reasons.",
              "Tap 'Apply / Intro'. Applied opportunities track as 'Applied'.",
            ],
          },
          {
            title: "Watch investor live streams",
            what: "Some investors stream live pitch-deck reviews or market analyses. Watching teaches you what investors look for.",
            why: "Seeing real investor thinking is invaluable prep for your own raise.",
            how: [
              "Open Live Streams, filter by 'Investing'.",
              "Open a stream to see the current deck, the investor's live notes (AI summary), and join the chat to ask questions.",
              "Tap 'Follow' to get notified of future streams.",
            ],
          },
        ],
      },
      {
        heading: "Finding work & talent",
        features: [
          {
            title: "Job matching",
            what: "With 'Job Seeking' active, Discover and Opportunities surface roles aligned to your interest graph — often posted by people you match with.",
            why: "Jobs surfaced through your network have higher response rates and better fit than cold applications.",
            how: ["Activate 'Job Seeking' in Discover filters.", "Open Opportunities, filter by 'Job'.", "Each shows match score, remote-OK status, and a referral source from your network."],
          },
          {
            title: "Freelance gigs",
            what: "Short-term contract opportunities (e.g. 'Build a RAG feature for a legal-tech SaaS') matched to your skills.",
            why: "Freelancing builds income and portfolio between full-time roles.",
            how: ["Open Opportunities, filter by 'Freelance'.", "Check compensation, deadline, and the referrer's trust score.", "Tap 'Apply / Intro'."],
          },
          {
            title: "Hiring (if you're building a team)",
            what: "Activate 'Hiring' to surface candidates, and post roles that get matched to others.",
            why: "Hire through your interest graph — candidates who genuinely care about your domain.",
            how: ["Activate 'Hiring' in intentions.", "Discover shows people in 'Job Seeking' mode whose interests fit your company.", "Message them directly with the role."],
          },
        ],
      },
      {
        heading: "Using the AI Coach as a founder",
        features: [
          {
            title: "Founder coaching",
            what: "Ask Eks anything founder-related: 'How do I find a technical co-founder?', 'What should my pitch deck include?', 'Which investor should I approach first?'",
            why: "Eks knows your graph and goals, so its advice is specific (e.g. 'Message Kwabena — he's a construction founder seeking a technical co-founder and you match 89%').",
            how: ["Open AI Coach.", "Ask in plain language, or use suggestion chips.", "Follow up — Eks remembers the conversation (last 12 turns)."],
            tip: "Ask Eks to draft intros: 'Draft a first message to Daniel about my AI infra startup.'",
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // 3. INVESTOR GUIDE
  // ===========================================================================
  {
    id: "investor",
    title: "Investor Guide",
    subtitle: "Find founders to back, source deals, and build your thesis — all aligned to your interests",
    audience: "Angel investors, VCs, and anyone backing founders",
    icon: "dollar",
    accent: "text-amber-400",
    intro:
      "Eks Connect helps investors source deals that fit their thesis, meet founders before the pitch, and share thinking live. Select 'Invest in Founders' (not 'Investing', which is for founders seeking money) to access investor-specific matching.",
    sections: [
      {
        heading: "Setting up as an investor",
        features: [
          {
            title: "Choose 'Invest in Founders'",
            what: "The 'Invest in Founders' intention signals you're an investor looking to back founders. (The 'Investing' mode is the inverse — for founders seeking funding.)",
            why: "This distinction ensures the matching engine pairs you with founders raising, not other investors.",
            how: [
              "During onboarding Intentions step, select 'Invest in Founders'.",
              "Or later: in Discover, ensure 'Invest in Founders' is among your active modes.",
              "Keep 'Networking' and 'Mentor' active too if you also advise.",
            ],
            tip: "If you accidentally pick 'Investing', the app thinks you're a founder seeking money and shows you other investors. Switch to 'Invest in Founders'.",
          },
          {
            title: "Define your investment thesis via goals",
            what: "Set goals like 'I want to fund climate-tech founders' or 'I'm scouting AI infrastructure deals'.",
            why: "Goals make the coach and matching engine surface founders in your specific thesis areas.",
            how: ["Open AI Coach → 'Goals'.", "Add a custom goal with the 'Invest in Founders' mode, e.g. 'I want to back 2 agri-tech founders this quarter'.", "Keep it active."],
          },
        ],
      },
      {
        heading: "Deal flow & founder discovery",
        features: [
          {
            title: "Founder matching",
            what: "Discover surfaces founders whose domain matches your thesis, ranked by how much their reading overlaps your investment interests.",
            why: "You meet founders before they pitch — based on genuine domain depth, not a cold inbound deck.",
            how: [
              "Open Discover with 'Invest in Founders' active.",
              "Founder cards show their domain (e.g. 'Agri-tech Founder'), shared interests with you, and why they match.",
              "Check 'currently raising' signals in their bio and presence.",
              "Message them with a warm intro referencing a shared interest.",
            ],
          },
          {
            title: "Founder live streams",
            what: "Founders stream their roadmaps, customer research, and product builds live. Watch to assess founder quality and market firsthand.",
            why: "Live streams reveal how a founder thinks and executes — far more signal than a polished deck.",
            how: [
              "Open Live Streams, filter by 'Business' or 'Research' or 'Investing'.",
              "Open a stream to see the current page, AI summary of what they're doing, and their tabs.",
              "Join the chat to ask questions or gauge responsiveness.",
              "Tap 'Follow' to track the founder.",
            ],
            tip: "A founder who streams their roadmap publicly is signaling transparency and hustle — both green flags.",
          },
          {
            title: "Opportunities feed",
            what: "The Opportunities engine can also surface accelerator cohorts, demo days, and pitch events aligned to your thesis.",
            why: "Batch deal flow from organized programs saves sourcing time.",
            how: ["Open Opportunities, filter by 'Accelerator' or 'Conference'.", "These are good places to meet many founders at once."],
          },
        ],
      },
      {
        heading: "Sharing your thinking & mentoring",
        features: [
          {
            title: "Stream your own analysis",
            what: "As an investor, you can live-stream pitch-deck reviews or market analyses. Followers watch and learn.",
            why: "Streaming builds your brand, attracts deal flow (founders watch too), and lets you mentor at scale.",
            how: [
              "Open Live Streams → 'Start a stream'.",
              "Set a title (e.g. 'Reviewing 3 climate-tech pitch decks live'), category 'Investing', and audience (Followers or Public).",
              "Sensitive tabs (your email, banking) are auto-blocked from streaming.",
              "Chat with viewers live; the AI generates a summary of your session.",
            ],
            tip: "Future: streamers will be able to monetize via tips and subscriptions. Start building an audience now.",
          },
          {
            title: "Mentor founders",
            what: "Use 'Mentor' or 'Mentorship' intentions to match with founders seeking guidance.",
            why: "Mentoring builds relationships that often lead to investments or advisor shares.",
            how: ["Activate 'Mentor' in intentions.", "Discover shows founders in 'Mentorship' mode.", "Message them to offer a chat."],
          },
        ],
      },
      {
        heading: "Privacy for investors",
        features: [
          {
            title: "Protect your deal flow",
            what: "Use domain rules to keep your portfolio dashboards, banking, and email private — even during streams.",
            why: "Investors handle sensitive financial and deal data. Auto-blocking prevents accidental exposure during live sessions.",
            how: [
              "Open Privacy → 'Domains'. Add rules for your bank, portfolio tracker, and email (e.g. *.bank.com → always-private).",
              "Sensitive categories (banking, email) are already auto-blocked from streams.",
              "Enable Private Mode before reviewing confidential decks.",
            ],
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // 4. CREATOR & STREAMER GUIDE
  // ===========================================================================
  {
    id: "creator",
    title: "Creator & Streamer Guide",
    subtitle: "Run live browsing streams, build an audience, and (soon) monetize your knowledge",
    audience: "Streamers, educators, experts, and anyone sharing discovery live",
    icon: "radio",
    accent: "text-rose-400",
    intro:
      "Live browsing streams are the core network-effect feature of Eks Connect: you broadcast what you're discovering — research, shopping, coding, learning — and viewers watch, chat, and join. This turns web exploration into social, educational, monetizable content.",
    sections: [
      {
        heading: "Starting a stream",
        features: [
          {
            title: "Start a browsing stream",
            what: "Open a streaming control panel, set a title, category, and audience, then go live. Your current tabs become the stream.",
            why: "Streams are how you broadcast discovery. The audience setting controls who can watch (public, followers, friends, or a private link).",
            how: [
              "Open Live Streams → 'Start a stream' (top-right).",
              "Enter a title (e.g. 'Researching AI agents for construction').",
              "Pick a category (Learning, Coding, Business, Investing, Research, etc.).",
              "Choose an audience: Public (anyone), Followers (approved), Friends (mutual), or Private link.",
              "Click 'Go live'. A visible indicator shows while streaming.",
            ],
            tip: "Specific titles attract the right viewers. 'Researching AI agents' beats 'browsing stuff'.",
          },
          {
            title: "Audience levels",
            what: "Four audience tiers: Public, Followers, Friends, Private link.",
            why: "Different content suits different audiences. A founder roadmap review might be Friends-only; a public tutorial is Public.",
            how: ["Choose during stream setup.", "Public = discoverable in the feed. Followers = only approved followers. Friends = mutuals. Private link = anyone with the URL."],
          },
        ],
      },
      {
        heading: "The streaming experience",
        features: [
          {
            title: "What viewers see",
            what: "Viewers see your current page (domain + title + description), your shared tabs, an AI-generated summary of what you're doing, viewer count, and a live chat.",
            why: "This is the Twitch/YouTube-Live model applied to web discovery — viewers learn by watching you explore.",
            how: ["Everything is automatic once you're live.", "The AI updates the summary as you navigate.", "Sensitive tabs show as '🔒 Private Tab' to viewers — never broadcast."],
          },
          {
            title: "Tab sharing & sync",
            what: "Viewers can open your shared tabs in their own browser — one tab or all at once ('Open all shared tabs').",
            why: "Lets viewers follow along or explore later. Great for tutorials and research streams.",
            how: [
              "As the streamer, your shared tabs appear to viewers.",
              "Viewers click a tab to open it, or 'Open all shared tabs' to clone your session.",
              "Tabs you mark private (or that are auto-blocked) never appear.",
            ],
          },
          {
            title: "Live chat & reactions",
            what: "A real-time chat sidebar with emoji reactions. Viewers can ask questions and suggest links.",
            why: "Chat is the community layer — it turns passive viewing into participation.",
            how: [
              "Viewers type in the chat box and press Enter.",
              "Reactions (❤️ 👍 😂 🔥) float in the chat.",
              "Chat is persisted per stream and works even if the realtime service hiccups (optimistic UI).",
            ],
            tip: "As a streamer, engage with chat — it dramatically increases watch time and follow rate.",
          },
          {
            title: "AI stream intelligence",
            what: "Eks auto-generates a summary of your stream (e.g. 'Comparing three solar battery suppliers by price, warranty, and capacity').",
            why: "Helps viewers decide whether to watch, and creates a searchable record of what each stream covered.",
            how: ["The summary appears in the stream viewer automatically.", "It updates as you navigate.", "Future: saved streams get chapters and key links from this summary."],
          },
        ],
      },
      {
        heading: "Discovery & audience building",
        features: [
          {
            title: "Stream discovery feed",
            what: "A TikTok/Twitch-style feed ranking live streams by your interest graph, trends, geography, and engagement.",
            why: "Viewers find streams relevant to them — a construction engineer sees 'Comparing concrete admixtures'; a developer sees 'Building an AI SaaS'.",
            how: ["Open Live Streams — the feed is the default view.", "Filter by category using the chips at the top.", "Each card shows LIVE badge, viewer count, streamer, and current page."],
          },
          {
            title: "Followers",
            what: "Viewers can follow you. Followers get notified of your future streams (if you set audience to Followers).",
            why: "Followers are your durable audience — they're who you monetize later.",
            how: ["Viewers tap 'Follow' on your stream or profile.", "Your follower count builds your trust score and discovery ranking.", "Manage followers from Friends."],
          },
          {
            title: "Stream recording & replay (roadmap)",
            what: "Planned: save streams as replays with AI-generated chapters, key links, and topic summaries.",
            why: "Replays turn live effort into evergreen learning resources and SEO.",
            how: ["Not yet live — planned feature. Start streaming now to build a backlog."],
          },
        ],
      },
      {
        heading: "Safety while streaming",
        features: [
          {
            title: "Sensitive-tab protection",
            what: "Banking, email, medical, NSFW, government, and password-manager sites are automatically blocked from streaming. They show as '🔒 Private Tab' to viewers.",
            why: "Prevents accidental credential or data leakage — the #1 risk of screen-sharing style streaming.",
            how: ["Automatic — no action needed.", "The block list is in Privacy → 'Sensitive'.", "You cannot override it during a stream (by design)."],
          },
          {
            title: "End stream anytime",
            what: "Instantly stop streaming with one click. The indicator disappears and no further tabs are shared.",
            why: "You must always be able to stop the broadcast immediately if something sensitive comes up.",
            how: ["Click the X (top-right) in the stream viewer, or the 'Stop' indicator.", "Confirm — sharing stops instantly."],
          },
          {
            title: "Private Mode before sensitive work",
            what: "Enable Private Mode before doing confidential work (reviewing a deck, checking finances). Nothing is shared or recorded.",
            why: "Belt-and-suspenders: even if you forget to end a stream, Private Mode blocks everything.",
            how: ["Toggle Private Mode from the sidebar footer or top bar before sensitive sessions.", "Friends see only 'Private session'."],
          },
        ],
      },
      {
        heading: "Monetization (roadmap)",
        features: [
          {
            title: "Future monetization",
            what: "Planned: tips, subscriptions, sponsored streams, premium communities, and paid workshops.",
            why: "Experts (investors, engineers, designers, consultants) can earn from their knowledge directly.",
            how: ["Not yet live. Build your audience and follower base now so you're ready when monetization ships."],
            tip: "The creators who start early and stream consistently will have the largest audiences when monetization opens.",
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // 5. ADMIN & DEVELOPER GUIDE
  // ===========================================================================
  {
    id: "admin",
    title: "Admin & Developer Guide",
    subtitle: "Architecture, codebase map, and maintenance procedures — everything to maintain, update, or upgrade without breaking features",
    audience: "Developers, maintainers, and operators",
    icon: "terminal",
    accent: "text-sky-400",
    intro:
      "This guide is written so a developer can onboard, maintain, update, or upgrade the Eks Connect codebase without breaking existing functionality. It covers the architecture, file map, data model, services, and safe change procedures.",
    sections: [
      {
        heading: "Architecture overview",
        features: [
          {
            title: "High-level architecture",
            what: "A Next.js 16 (App Router) PWA as the primary app, a separate Bun + Socket.IO realtime mini-service for live features, a SQLite database via Prisma, and server-side AI via z-ai-web-dev-sdk. A Caddy gateway routes traffic.",
            why: "Separation of concerns: the Next app handles UI, API, and AI; the realtime service handles WebSocket fan-out (presence, stream chat); the gateway exposes a single port externally.",
            how: [
              "Next.js app: port 3000 (bun run dev). This is the only user-facing route (/).",
              "Realtime service: port 3003 (mini-services/realtime). Reached via the gateway with ?XTransformPort=3003.",
              "Database: SQLite at db/custom.db, managed by Prisma.",
              "Gateway: Caddy on port 81, forwards /?XTransformPort=N to localhost:N.",
            ],
          },
          {
            title: "Request routing & the gateway",
            what: "All external traffic goes through Caddy (port 81). For the main app, it proxies to localhost:3000. For the realtime service, requests include ?XTransformPort=3003 in the query and Caddy proxies to localhost:3003.",
            why: "Only one port can be exposed externally. The XTransformPort query param is the convention to reach other local services.",
            how: [
              "Frontend calls to the realtime service MUST use: io('/?XTransformPort=3003', {...}) — never http://localhost:3003.",
              "All API calls use relative paths (e.g. /api/coach), never absolute URLs with ports.",
              "WebSocket path MUST be '/' (Caddy forwards based on path).",
            ],
            tip: "Never hardcode localhost:3003 in frontend code. Always use the XTransformPort query param. See src/hooks/use-realtime.ts for the canonical pattern.",
          },
          {
            title: "Tech stack",
            what: "Next.js 16, React 19, TypeScript 5, Tailwind CSS 4, shadcn/ui (New York), Prisma 6 (SQLite), Zustand (client state), TanStack Query (available for server state), next-themes (dark/light), framer-motion (animation), recharts (charts), socket.io (client) + socket.io-server (service), z-ai-web-dev-sdk (AI, server-only).",
            why: "A consistent, modern stack keeps the codebase maintainable and leverages each tool's strengths.",
            how: ["Dependencies are in package.json (app) and mini-services/realtime/package.json (service).", "Install with: bun install (app) and cd mini-services/realtime && bun install (service)."],
          },
        ],
      },
      {
        heading: "Codebase map",
        features: [
          {
            title: "Frontend structure",
            what: "All UI is in src/. The app is a single route (/) with a view-state router driven by Zustand.",
            why: "A single route with client-side view switching keeps the PWA simple and fast, and matches the 'only / route' constraint.",
            how: [
              "src/app/page.tsx — entry: shows Onboarding or AppShell based on store.onboarded.",
              "src/app/layout.tsx — root layout, theme provider, fonts, metadata, PWA manifest.",
              "src/app/globals.css — design system (emerald/teal, dark-first, custom utilities).",
              "src/components/app-shell.tsx — sidebar + mobile sheet + footer + DM dialog host.",
              "src/components/onboarding.tsx — 5-step consent flow.",
              "src/components/views/*.tsx — the 8 main views + docs view (home, discover, streams, friends, opportunities, coach, insights, privacy, docs).",
              "src/components/shared.tsx — StarRating, CompatibilityRing, PresenceDot, LiveBadge, InterestPill, SectionHeader.",
              "src/components/theme-toggle.tsx, dm-dialog.tsx, app-footer.tsx, nav-config.ts.",
              "src/components/ui/* — shadcn/ui primitives (do not edit; regenerate if needed).",
            ],
          },
          {
            title: "State management",
            what: "Zustand store at src/lib/store.ts with localStorage persistence (key: 'eks-connect-store'). Holds onboarding state, permissions, presence, relationship modes, goals, privacy rules, coach messages, followed IDs, joined communities, and DM threads.",
            why: "A single persisted store gives instant app state across reloads and a clear source of truth. No server session needed for the demo.",
            how: [
              "Read state: const x = useAppStore((s) => s.x);",
              "Call actions: const setView = useAppStore((s) => s.setView);",
              "Imperative (outside React): useAppStore.getState().setView('home');",
              "Add new persisted state: add to the interface, the initial state object, the action, the resetAll(), and the partialize() function.",
            ],
            tip: "When adding new persisted fields, existing users' localStorage won't have them — always provide defaults so the app doesn't crash on old stores.",
          },
          {
            title: "Backend API routes",
            what: "Next.js Route Handlers in src/app/api/. All use runtime='nodejs' and most use dynamic='force-dynamic' (AI routes).",
            why: "Server-side only is mandatory for z-ai-web-dev-sdk. Route handlers keep the API co-located with the app.",
            how: [
              "src/app/api/coach/route.ts — POST: AI coach chat (uses chat() helper).",
              "src/app/api/recommendations/route.ts — GET: 5 explainable recommendations (chatJSON).",
              "src/app/api/matches/route.ts — GET: 3 matchmaking archetypes (chatJSON).",
              "src/app/api/insights/route.ts — GET: weekly recap + emerging + suggested skill/communities (chatJSON).",
              "src/app/api/streams/route.ts — GET: static stream list.",
              "src/app/api/opportunities/route.ts — GET: static opportunities list.",
              "src/app/api/seed/route.ts — POST: idempotent DB seed via Prisma.",
              "All AI routes have static fallbacks so they never 500 if the model fails.",
            ],
          },
          {
            title: "AI integration",
            what: "src/lib/ai.ts wraps z-ai-web-dev-sdk with chat() and chatJSON() helpers. Used only in API routes.",
            why: "Centralizing AI calls means consistent error handling, retries, and JSON extraction in one place.",
            how: [
              "chat(systemPrompt, userMessage, history?) → string",
              "chatJSON<T>(systemPrompt, userMessage, history?) → T (parses JSON, strips code fences, extracts first {...} or [...])",
              "Both use thinking: { type: 'disabled' } for standard completions.",
              "NEVER import z-ai-web-dev-sdk in client code (src/components, src/hooks). Only in src/app/api and src/lib/ai.ts.",
            ],
            tip: "Always wrap AI calls in try/catch and provide a static fallback. The user must never see a 500 because the model timed out.",
          },
          {
            title: "Realtime service",
            what: "A standalone Bun project at mini-services/realtime/ running Socket.IO on port 3003. Handles presence, stream chat, and live browsing feed events.",
            why: "Next.js isn't ideal for long-lived WebSocket connections; a dedicated service scales better and restarts independently.",
            how: [
              "Entry: mini-services/realtime/index.ts.",
              "package.json scripts: dev (bun index.ts), start.",
              "Events: presence:join/update/leave, stream:join/history/message/reaction/leave/tab, feed:browsing, test.",
              "In-memory state: users Map, streamMessages Map (capped 50).",
              "Start: cd mini-services/realtime && bun run dev (or use supervisor.sh for auto-restart).",
            ],
            tip: "The service is stateless (in-memory) — restarting loses presence and chat history. The frontend is resilient: optimistic UI + seeded messages mean chat works even if the service is down.",
          },
          {
            title: "Data model",
            what: "Prisma schema at prisma/schema.prisma. SQLite now, portable to PostgreSQL. Models: User, Interest, PageVisit, Friend, LiveStream, Message, Opportunity, Goal, PrivacyRule, Badge.",
            why: "A normalized schema with indexes supports the full feature set and is portable to a production DB.",
            how: [
              "Edit prisma/schema.prisma.",
              "Push changes: bun run db:push (dev). For migrations: bun run db:migrate.",
              "Regenerate client: bun run db:generate.",
              "Access in code: import { db } from '@/lib/db';",
              "The schema uses String for enums (SQLite limitation) — document valid values in comments.",
            ],
          },
        ],
      },
      {
        heading: "Maintenance procedures",
        features: [
          {
            title: "Running the project",
            what: "Start the Next.js dev server and the realtime service. Both must be running for full functionality.",
            why: "The app needs the Next server for UI/API/AI and the realtime service for live chat/presence.",
            how: [
              "App: bun run dev (starts on port 3000).",
              "Realtime: cd mini-services/realtime && bun run dev (port 3003). For stability across sessions, use supervisor.sh.",
              "Lint: bun run lint.",
              "DB: bun run db:push (after schema changes).",
              "Preview: use the Preview Panel on the right (do NOT visit localhost:3000 directly — it's internal).",
            ],
            tip: "If live chat seems broken, check that port 3003 is listening (lsof -i:3003). The frontend degrades gracefully with optimistic UI, so chat still 'works' locally.",
          },
          {
            title: "Adding a new view",
            what: "To add a new top-level view (e.g. a 'Settings' page):",
            why: "Follows the established pattern so navigation, persistence, and animation all work.",
            how: [
              "1. Add the view id to ViewId in src/lib/types.ts.",
              "2. Add a NavItem to NAV_ITEMS in src/components/nav-config.ts.",
              "3. Create src/components/views/<name>.tsx exporting <Name>View.",
              "4. Import and render it in src/app/page.tsx inside the AnimatePresence switch.",
              "5. (Optional) Add any new persisted state to src/lib/store.ts.",
            ],
          },
          {
            title: "Adding a new API route",
            what: "Create src/app/api/<name>/route.ts with export async function GET/POST. Use the ai.ts helpers for AI.",
            why: "Co-located Route Handlers are the Next.js App Router convention.",
            how: [
              "Add 'use server' is NOT needed — Route Handlers are server by default.",
              "Add export const runtime = 'nodejs'; and export const dynamic = 'force-dynamic'; for AI routes.",
              "For AI: import { chat, chatJSON } from '@/lib/ai';",
              "Always wrap in try/catch, return Response.json({ error }, { status: 500 }) on failure.",
              "Provide a static fallback for AI routes so they never 500.",
            ],
          },
          {
            title: "Updating the database schema",
            what: "Edit prisma/schema.prisma, then push to the DB.",
            why: "Schema changes require regenerating the Prisma client and syncing the DB.",
            how: [
              "1. Edit prisma/schema.prisma.",
              "2. Run: bun run db:push (this also regenerates the client).",
              "3. If you added a model field with a default, existing rows get the default.",
              "4. For breaking changes in dev: bun run db:reset (destroys data).",
              "5. For production: use bun run db:migrate (creates a migration).",
            ],
            tip: "SQLite doesn't support adding NOT NULL columns without defaults easily. Always provide a default for new required fields.",
          },
          {
            title: "Updating AI prompts",
            what: "AI behavior is controlled by system prompts in src/app/api/*/route.ts and the ai.ts helpers.",
            why: "Prompt changes improve output quality or add capabilities without code refactors.",
            how: [
              "Edit the system prompt string in the relevant route file.",
              "For JSON outputs, the helper already appends 'Respond with VALID JSON only...'.",
              "Test via curl: curl http://localhost:3000/api/recommendations?interests=AI",
              "Keep prompts focused; long prompts slow responses and cost tokens.",
            ],
          },
          {
            title: "Updating seed data",
            what: "Demo data (people, streams, opportunities, friends, badges, interests) lives in src/lib/seed-data.ts.",
            why: "Seed data drives the entire demo experience. Update it to reflect new features or locales.",
            how: [
              "Edit src/lib/seed-data.ts.",
              "Add new people to PEOPLE, streams to LIVE_STREAMS, opportunities to OPPORTUNITIES, etc.",
              "Keep the TypeScript types in src/lib/types.ts in sync.",
              "Avatars are inline SVG data URIs (the av() helper) — no external image dependencies.",
            ],
          },
        ],
      },
      {
        heading: "Upgrade procedures (safe changes)",
        features: [
          {
            title: "Upgrading Next.js or dependencies",
            what: "Bumping major versions of Next.js, React, or Prisma.",
            why: "Major upgrades can break APIs, routing, or the build.",
            how: [
              "1. Check the official upgrade guide for breaking changes.",
              "2. Bump the version in package.json.",
              "3. Run bun install.",
              "4. Run bun run lint and fix errors.",
              "5. Run bun run dev and click through every view in the browser.",
              "6. Test all API routes with curl.",
              "7. Test the realtime service still connects (check lsof -i:3003).",
              "8. Commit only after full manual verification.",
            ],
            tip: "Never run bun run build in this environment — the dev server (bun run dev) is the source of truth. The build is configured for standalone output but isn't used here.",
          },
          {
            title: "Adding a new realtime event",
            what: "To add a new socket event (e.g. 'stream:question'):",
            why: "New live features need new events on both server and client.",
            how: [
              "1. Server: add a socket.on('stream:question', ...) handler in mini-services/realtime/index.ts.",
              "2. Client: emit and listen in src/hooks/use-realtime.ts (add to useStreamChat or a new hook).",
              "3. Always wrap client socket calls in try/catch and use optimistic UI so a service outage doesn't break the UX.",
              "4. Restart the realtime service after server changes (bun --hot or supervisor.sh).",
            ],
          },
          {
            title: "Adding a new relationship mode",
            what: "To add a new intention (e.g. 'Volunteering'):",
            why: "Intentions drive matching and coach context.",
            how: [
              "1. Add to RELATIONSHIP_MODES in src/lib/seed-data.ts (keep the `as const`).",
              "2. Add an icon mapping in src/components/onboarding.tsx (IntentionsStep icons object).",
              "3. Optionally assign it to people in PEOPLE[].modes.",
              "4. The Discover filter chips slice may need extending (currently slice(0, 11)).",
              "5. The store persists relationshipModes as strings — existing users are unaffected.",
            ],
          },
          {
            title: "Chrome Extension (Manifest V3) — implemented",
            what: "A real MV3 extension at extension/ that runs the local browsing analysis engine in a service worker. It builds the interest graph on-device, classifies every page (safe/sensitive/private), auto-blocks sensitive categories, and lets users share consented pages or start tab streams.",
            why: "The extension is the natural home for browsing analysis — it has permitted tab access the web app can only simulate. Moving the graph builder into the service worker is strictly more private (raw URLs never leave the device) and more accurate.",
            how: [
              "Build: cd extension && bun install && bun run build (produces background.js, content.js, popup.js).",
              "Load: chrome://extensions → Developer mode → Load unpacked → select extension/.",
              "Browse: the popup shows current page classification + your live interest graph (top 5).",
              "Share: 'Share this page to feed' POSTs to /api/feed/share (defense-in-depth sensitive block).",
              "Stream: 'Start a tab stream' broadcasts current tab metadata to followers via the realtime service.",
              "Shared pure-TS logic: extension/src/lib/privacy.ts and interest-graph.ts are portable — importable by the web app too.",
            ],
            tip: "Chrome Web Store review will approve this design: granular permissions (storage, tabs, activeTab, scripting), optional host permissions requested on-demand, clear single purpose, no raw URL upload.",
          },
          {
            title: "Mobile app (Capacitor) — scaffolded",
            what: "A Capacitor shell at mobile/ that wraps the built PWA as a native iOS/Android app, adding screen-broadcast streaming via ReplayKit (iOS) and MediaProjection (Android).",
            why: "Mobile cannot read what users watch on TikTok/Instagram (OS sandbox), but it CAN screen-broadcast. This is the one capability mobile has that web/extension don't — followers see your screen, like Discord mobile screen-share.",
            how: [
              "Scaffold: mobile/capacitor.config.ts + mobile/src/screen-capture.ts (native bridge interface).",
              "Generate native projects: npx cap add ios && npx cap add android (needs Xcode/Android Studio).",
              "Screen-broadcast: native ReplayKit/MediaProjection → WebRTC publisher → SFU (Milestone 3).",
              "Sync graph: mobile reads anonymized embeddings the extension uploaded (opt-in) via GET /api/profile/embeddings.",
              "Honest limit: cannot read TikTok/Instagram URLs — only screen-broadcast them.",
            ],
            tip: "The realtime Socket.IO service handles chat/presence/stream-metadata for all platforms. Only the video track needs a separate WebRTC SFU (Milestone 3).",
          },
          {
            title: "Cross-platform architecture",
            what: "Three platforms from one shared core: Next.js PWA (src/), Chrome MV3 extension (extension/), Capacitor mobile (mobile/). The realtime service (mini-services/realtime/) is the shared backbone. See ARCHITECTURE.md for the full plan and milestone roadmap.",
            why: "Keeps the working web app intact (no risky refactor), lets each platform do what it's best at (extension = local analysis, mobile = screen-broadcast, web = full UI + API), and shares types, privacy logic, and the realtime service across all three.",
            how: [
              "Shared: src/lib/types.ts, extension/src/lib/privacy.ts + interest-graph.ts (pure TS, portable), the realtime service.",
              "Web: hosts the API, AI, Prisma, full UI. Source of truth.",
              "Extension: local analysis engine + popup. Posts to /api/feed/share.",
              "Mobile: wraps the web build + native screen-capture plugin.",
              "Milestones: 1 (extension) ✅, 2 (mobile scaffold) ✅, 3 (WebRTC SFU), 4 (cross-platform sync), 5 (extension tab-capture video), 6 (store readiness).",
            ],
          },
        ],
      },
      {
        heading: "Troubleshooting",
        features: [
          {
            title: "Live chat not working",
            what: "Stream chat messages don't appear, or presence doesn't update.",
            why: "Usually the realtime service (port 3003) is down, or the gateway isn't forwarding.",
            how: [
              "Check: lsof -i:3003 (should show bun listening).",
              "If down: cd mini-services/realtime && bun run dev (or supervisor.sh).",
              "Check gateway: curl 'http://localhost:81/?XTransformPort=3003&EIO=4&transport=polling' — should return a socket.io handshake (starts with 0{).",
              "If gateway returns 502/HTML, the service is down — restart it.",
              "The frontend has optimistic UI + seeded messages, so chat still shows locally even if the socket fails.",
            ],
          },
          {
            title: "AI coach / recommendations return errors",
            what: "API routes return 500 or empty responses.",
            why: "The z-ai-web-dev-sdk may be unavailable, or the API key/credentials are missing.",
            how: [
              "Check dev.log for the specific error.",
              "All AI routes have static fallbacks — they should return 200 with fallback data, not 500.",
              "If you see 500, the fallback logic may have a bug — check the route's catch block.",
              "The frontend also handles failures gracefully (shows fallback content).",
            ],
          },
          {
            title: "Hydration mismatch warnings",
            what: "Console warnings about server/client HTML mismatch.",
            why: "The Zustand persisted store causes the client to render different content than the server.",
            how: [
              "src/app/page.tsx uses a mounted flag to defer rendering until the client hydrates — keep this pattern.",
              "Any component reading persisted store state on first render should guard with a mounted check or use useEffect.",
            ],
          },
          {
            title: "Sticky footer not sticking",
            what: "Footer floats or overlaps content on short pages.",
            why: "The layout uses min-h-screen flex flex-col on the root and mt-auto on the footer.",
            how: ["Verify src/components/app-shell.tsx root div has 'flex min-h-screen flex-col'.", "Verify AppFooter has 'mt-auto'.", "Don't wrap the footer in a constrained-height container."],
          },
        ],
      },
      {
        heading: "Security & privacy checklist (for maintainers)",
        features: [
          {
            title: "Never break these invariants",
            what: "Hard rules that must hold in every change:",
            why: "These are the privacy and safety guarantees the product is built on. Breaking them betrays user trust and may violate store policies.",
            how: [
              "1. z-ai-web-dev-sdk is NEVER imported in client code. (Lint will catch some cases.)",
              "2. Sensitive categories (banking, medical, email, government, NSFW) are NEVER shared in streams or feeds — the auto-block in Privacy → Sensitive is sacred.",
              "3. Raw browsing history is NEVER uploaded. Only anonymized embeddings/metadata, and only after consent.",
              "4. All API calls use relative paths + XTransformPort, never absolute localhost URLs.",
              "5. The realtime service uses path: '/' and fixed port 3003 — never change these (Caddy depends on them).",
              "6. Private Mode is a kill switch — when on, NOTHING is shared, no exceptions.",
            ],
          },
        ],
      },
    ],
  },
];
