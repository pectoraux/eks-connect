// Native bridge for screen-broadcast capture.
// iOS: ReplayKit Broadcast Extension → publishes a WebRTC video track.
// Android: MediaProjection → VirtualDisplay → WebRTC video track.
//
// This is the mobile-unique feature: streaming your SCREEN (including TikTok,
// Instagram, any app) to followers. Web/extension cannot do this.
//
// Capacitor plugin interface (scaffold — native implementations live in
// ios/ and android/ after `npx cap add`).

export interface ScreenCaptureOptions {
  includeAudio: boolean;
  streamTitle: string;
  streamCategory: string;
  audience: "public" | "followers" | "friends" | "link";
}

export interface ScreenCaptureResult {
  ok: boolean;
  streamId: string;
  webrtcEndpoint?: string; // SFU ingest URL
  error?: string;
}

export interface ScreenCapturePlugin {
  isAvailable(): Promise<boolean>;
  startBroadcast(opts: ScreenCaptureOptions): Promise<ScreenCaptureResult>;
  stopBroadcast(): Promise<{ ok: boolean }>;
  isBroadcasting(): Promise<boolean>;
}

// Capacitor bridges to native via @capacitor/core. Scaffold:
//
//   import { registerPlugin } from "@capacitor/core";
//   export const ScreenCapture = registerPlugin<ScreenCapturePlugin>("ScreenCapture");
//
// Then in a React component:
//
//   const [live, setLive] = useState(false);
//   const goLive = async () => {
//     const res = await ScreenCapture.startBroadcast({
//       includeAudio: true,
//       streamTitle: "Watching TikTok with you all",
//       streamCategory: "Entertainment",
//       audience: "followers",
//     });
//     if (res.ok) {
//       // 1. Start WebRTC publisher to res.webrtcEndpoint
//       // 2. Emit stream:created via the realtime service (chat/metadata)
//       setLive(true);
//     }
//   };

export const SCREEN_CAPTURE_NOTES = `
Honest capability summary (for the UI):

- Mobile CAN screen-broadcast: followers see your screen including TikTok/Instagram.
- Mobile CANNOT read TikTok/Instagram URLs or content as structured data (OS sandbox).
- The experience is "share my screen" (like Discord mobile screen-share), not
  "share this specific TikTok URL."
- A clear "🔴 LIVE" indicator shows while broadcasting. Stop anytime.
- Sensitive content on screen is the broadcaster's responsibility — the OS does
  not let us block it (unlike the extension, which can block by domain).
`;
