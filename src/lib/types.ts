// Shared domain types for Eks Connect

export type ViewId =
  | "home"
  | "discover"
  | "streams"
  | "friends"
  | "opportunities"
  | "coach"
  | "insights"
  | "privacy"
  | "docs"
  | "admin";

export type RelationshipMode =
  | "Friends"
  | "Dating"
  | "Networking"
  | "Co-founder"
  | "Mentor"
  | "Mentorship"
  | "Hiring"
  | "Job Seeking"
  | "Freelancing"
  | "Investing"
  | "Learning"
  | "Study Partner"
  | "Gaming"
  | "Travel"
  | "Local Community";

export type PresenceStatus =
  | "online"
  | "away"
  | "reading"
  | "watching"
  | "researching"
  | "working"
  | "available"
  | "dnd"
  | "invisible";

export type VisibilityLevel =
  | "private"
  | "close"
  | "friends"
  | "followers"
  | "public";

export interface Interest {
  id: string;
  name: string;
  /** 0..5 stars */
  level: number;
  /** trend direction */
  trend: "rising" | "stable" | "falling";
  category: "technology" | "career" | "lifestyle" | "creative" | "learning" | "finance" | "other";
  /** share of attention, 0..1 */
  weight: number;
}

export interface Person {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  role: string;
  location: string;
  country: string;
  city: string;
  distanceKm: number;
  online: boolean;
  presence: PresenceStatus;
  sharedInterests: string[];
  complementaryInterests: string[];
  compatibility: number; // 0..100
  reasons: string[];
  modes: RelationshipMode[];
  profession: string;
  ageRange?: string;
  gender?: string;
  languages: string[];
  bio: string;
  trustScore: number;
  isFriend?: boolean;
}

export interface BrowsingPage {
  id: string;
  url: string;
  title: string;
  domain: string;
  category: string;
  topic: string;
  readingTimeSec: number;
  visits: number;
  lastVisited: string;
  sensitivity: "safe" | "sensitive" | "private";
  visibility: VisibilityLevel;
}

export interface LiveStream {
  id: string;
  streamer: {
    id: string;
    name: string;
    handle: string;
    avatar: string;
    role: string;
    trustScore: number;
  };
  title: string;
  category: string;
  audience: "public" | "followers" | "friends" | "link" | "group";
  viewerCount: number;
  startedAt: string;
  currentSite: {
    domain: string;
    title: string;
    description: string;
    url: string;
  };
  tabs: { title: string; domain: string; url: string; shared: boolean }[];
  aiSummary: string;
  tags: string[];
  reactions: number;
  isLive: boolean;
}

export interface Opportunity {
  id: string;
  type:
    | "Job"
    | "Freelance"
    | "Co-founder"
    | "Investor"
    | "Accelerator"
    | "Hackathon"
    | "Conference"
    | "Scholarship"
    | "Open-source"
    | "Volunteer"
    | "Competition";
  title: string;
  org: string;
  location: string;
  remote: boolean;
  description: string;
  matchScore: number; // 0..100
  reasons: string[];
  tags: string[];
  postedAt: string;
  deadline?: string;
  compensation?: string;
}

export interface Friend {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  role: string;
  presence: PresenceStatus;
  online: boolean;
  currentActivity?: {
    type: "reading" | "watching" | "researching" | "working" | "browsing";
    title: string;
    domain: string;
    visibility: VisibilityLevel;
  };
  sharedInterests: string[];
  group: "Close Friends" | "Family" | "Work" | "Following";
  trustScore: number;
  unreadCount?: number;
}

export interface PrivacyRule {
  id: string;
  domain: string;
  level: "always-private" | "always-public" | "ask";
  isWildcard: boolean;
  category?: string;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  earned: boolean;
  progress?: number;
}

export interface CoachMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface AppPermissions {
  visitedUrls: boolean;
  readingTime: boolean;
  scrollBehavior: boolean;
  searchQueries: boolean;
  bookmarks: boolean;
  openTabs: boolean;
  shareEmbeddings: boolean;
  discoverable: boolean;
  liveBrowsing: boolean;
  nearbyDiscovery: boolean;
}

export interface Goal {
  id: string;
  text: string;
  mode: RelationshipMode;
  active: boolean;
}
