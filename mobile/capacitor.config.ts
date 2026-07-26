// Capacitor configuration for Eks Connect mobile app.
// Run `npx cap add ios` and `npx cap add android` after installing Capacitor.
// This file is the scaffold; the native projects are generated on a dev machine.

import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.eksconnect.app",
  appName: "Eks Connect",
  webDir: "out", // Next.js static export output (configure in next.config)
  bundledWebRuntime: false,
  server: {
    // During development, you can point at the dev server instead of bundling:
    // url: "http://localhost:3000",
    androidScheme: "https",
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1500,
      backgroundColor: "#0a0f0d",
      showSpinner: false,
    },
  },
  ios: {
    contentInset: "always",
  },
  android: {
    allowMixedContent: false,
  },
};

export default config;
