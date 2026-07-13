"use client";

import * as React from "react";
import { io, type Socket } from "socket.io-client";

let socket: Socket | null = null;

/**
 * A per-browser-session user ID. Each tab/browser gets its own random ID so
 * that two users testing on different browsers don't share the same identity.
 * Stored in sessionStorage so it persists across reloads within the same tab
 * but differs between tabs/sessions.
 */
function getSessionUserId(): string {
  if (typeof window === "undefined") return "server";
  let id = sessionStorage.getItem("eks-session-user-id");
  if (!id) {
    id = "u_" + Math.random().toString(36).slice(2, 10);
    sessionStorage.setItem("eks-session-user-id", id);
  }
  return id;
}

function getSessionUserName(): string {
  if (typeof window === "undefined") return "You";
  let name = sessionStorage.getItem("eks-session-user-name");
  if (!name) {
    const names = ["Viewer", "Explorer", "Builder", "Researcher", "Creator", "Founder"];
    name = names[Math.floor(Math.random() * names.length)];
    sessionStorage.setItem("eks-session-user-name", name);
  }
  return name;
}

export function useRealtime() {
  const [online, setOnline] = React.useState(false);
  const [presence, setPresence] = React.useState<
    { userId: string; name: string; handle: string; status: string }[]
  >([]);

  React.useEffect(() => {
    if (!socket) {
      try {
        socket = io("/?XTransformPort=3003", {
          transports: ["websocket", "polling"],
          forceNew: true,
          reconnection: true,
          reconnectionAttempts: 5,
          reconnectionDelay: 1000,
          timeout: 8000,
        });
      } catch (e) {
        console.warn("[realtime] socket init failed", e);
      }
    }
    const s = socket;
    if (!s) return;
    const onConnect = () => setOnline(true);
    const onDisconnect = () => setOnline(false);
    const onPresence = (data: any) =>
      setPresence(Array.isArray(data) ? data : data?.users ?? []);
    s.on("connect", onConnect);
    s.on("disconnect", onDisconnect);
    s.on("presence:update", onPresence);
    return () => {
      s.off("connect", onConnect);
      s.off("disconnect", onDisconnect);
      s.off("presence:update", onPresence);
    };
  }, []);

  return { socket, online, presence };
}

export interface StreamChatMessage {
  id: string;
  userId: string;
  name: string;
  content: string;
  timestamp: number;
  system?: boolean;
}

const SEED_MESSAGES: StreamChatMessage[] = [
  {
    id: "seed1",
    userId: "system",
    name: "System",
    content: "Welcome to the stream! Be kind and respectful. 🔒 Sensitive tabs are never shared.",
    timestamp: Date.now() - 60000,
    system: true,
  },
  {
    id: "seed2",
    userId: "u_x",
    name: "A fellow explorer",
    content: "This is fascinating — thanks for streaming!",
    timestamp: Date.now() - 45000,
  },
];

export function useStreamChat(streamId: string | null) {
  const { socket } = useRealtime();
  const [messages, setMessages] = React.useState<StreamChatMessage[]>(SEED_MESSAGES);
  const [reactions, setReactions] = React.useState<{ emoji: string; userId: string }[]>([]);
  const myUserId = React.useMemo(() => getSessionUserId(), []);
  const myUserName = React.useMemo(() => getSessionUserName(), []);

  React.useEffect(() => {
    if (!streamId) return;
    // reset to seed messages on stream change
    setMessages(SEED_MESSAGES);
    setReactions([]);
    if (!socket) return;
    try {
      socket.emit("stream:join", { streamId, userId: myUserId, name: myUserName });
    } catch {
      /* ignore */
    }

    const onHistory = (data: any) => {
      if (data?.streamId === streamId && data?.messages?.length) {
        const serverMsgs = data.messages.map((m: any) => ({
          id: m.id ?? Math.random().toString(36),
          userId: m.userId ?? "system",
          name: m.name ?? "System",
          content: m.content,
          timestamp: m.timestamp ?? Date.now(),
          system: m.system,
        }));
        setMessages((prev) => {
          // Don't clobber optimistic messages the user just sent
          const myRecent = prev.filter((m) => m.userId === myUserId);
          return [...serverMsgs, ...myRecent];
        });
      }
    };
    const onMessage = (data: any) => {
      if (data?.streamId !== streamId) return;
      setMessages((prev) => {
        // Dedupe: skip if this is our own optimistic message echoed back
        if (data.userId === myUserId) {
          const exists = prev.some(
            (m) => m.userId === myUserId && m.content === data.content
          );
          if (exists) return prev;
        }
        return [
          ...prev,
          {
            id: data.id ?? Math.random().toString(36),
            userId: data.userId,
            name: data.name,
            content: data.content,
            timestamp: data.timestamp ?? Date.now(),
            system: data.system,
          },
        ];
      });
    };
    const onReaction = (data: any) => {
      if (data?.streamId !== streamId) return;
      // Skip our own echoed reaction — the optimistic add in sendReaction already showed it
      if (data?.userId === myUserId) return;
      setReactions((prev) => [...prev, { emoji: data.emoji, userId: data.userId }]);
    };

    socket.on("stream:history", onHistory);
    socket.on("stream:message", onMessage);
    socket.on("stream:reaction", onReaction);

    return () => {
      try {
        socket.emit("stream:leave", { streamId, userId: myUserId });
      } catch {
        /* ignore */
      }
      socket.off("stream:history", onHistory);
      socket.off("stream:message", onMessage);
      socket.off("stream:reaction", onReaction);
    };
  }, [socket, streamId, myUserId, myUserName]);

  const sendMessage = (content: string) => {
    if (!content.trim()) return;
    const msg: StreamChatMessage = {
      id: `m${Date.now()}`,
      userId: myUserId,
      name: myUserName,
      content: content.trim(),
      timestamp: Date.now(),
    };
    // Optimistic: show immediately regardless of socket state
    setMessages((prev) => [...prev, msg]);
    if (socket) {
      try {
        socket.emit("stream:message", {
          streamId,
          userId: myUserId,
          name: myUserName,
          content: content.trim(),
        });
      } catch {
        /* ignore */
      }
    }
  };

  const sendReaction = (emoji: string) => {
    setReactions((prev) => [...prev, { emoji, userId: myUserId }]);
    if (socket) {
      try {
        socket.emit("stream:reaction", { streamId, userId: myUserId, emoji });
      } catch {
        /* ignore */
      }
    }
  };

  return { messages, reactions, sendMessage, sendReaction };
}

/**
 * Hook for the global stream feed: listens for streams created/ended by OTHER
 * users (via the realtime service) and exposes functions to broadcast your own
 * stream lifecycle events. This is what makes a stream started by User A appear
 * in User B's discovery feed.
 */
export function useStreamFeed() {
  const { socket } = useRealtime();
  const [remoteStreams, setRemoteStreams] = React.useState<any[]>([]);
  const [endedIds, setEndedIds] = React.useState<Set<string>>(new Set());

  React.useEffect(() => {
    if (!socket) return;
    const onNew = (data: any) => {
      if (data?.stream?.id) {
        setRemoteStreams((prev) =>
          prev.some((s) => s.id === data.stream.id) ? prev : [data.stream, ...prev]
        );
      }
    };
    const onEnded = (data: any) => {
      if (data?.streamId) {
        setEndedIds((prev) => new Set(prev).add(data.streamId));
        setRemoteStreams((prev) => prev.filter((s) => s.id !== data.streamId));
      }
    };
    socket.on("stream:new", onNew);
    socket.on("stream:ended", onEnded);
    return () => {
      socket.off("stream:new", onNew);
      socket.off("stream:ended", onEnded);
    };
  }, [socket]);

  const broadcastStreamCreated = (stream: any) => {
    if (socket) {
      try {
        socket.emit("stream:created", { stream });
      } catch {
        /* ignore */
      }
    }
  };

  const broadcastStreamEnded = (streamId: string) => {
    if (socket) {
      try {
        socket.emit("stream:ended", { streamId });
      } catch {
        /* ignore */
      }
    }
  };

  return { remoteStreams, endedIds, broadcastStreamCreated, broadcastStreamEnded };
}

