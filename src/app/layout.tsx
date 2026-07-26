import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme-provider";
import { AuthProvider } from "@/components/auth-provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Eks Connect — AI Relationship & Opportunity Discovery",
  description:
    "A privacy-first AI companion that turns your browsing into an evolving interest graph — to discover people, communities, and opportunities that align with who you actually are. Permission-based, local-first, never surveillance.",
  keywords: [
    "Eks Connect",
    "AI companion",
    "interest graph",
    "privacy-first",
    "relationship discovery",
    "opportunity engine",
    "PWA",
  ],
  authors: [{ name: "Eks Connect" }],
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
  openGraph: {
    title: "Eks Connect — AI Relationship & Opportunity Discovery",
    description:
      "Privacy-first AI that turns browsing into meaningful connection. Discover people, communities, and opportunities.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Eks Connect",
    description: "Privacy-first AI relationship & opportunity discovery.",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0f0d",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <AuthProvider>
            {children}
            <Toaster />
            <SonnerToaster position="bottom-right" />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
