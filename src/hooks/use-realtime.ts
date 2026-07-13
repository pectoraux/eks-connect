"use client";

import * as React from "react";
import { io, type Socket } from "socket.io-client";

let socket: Socket | null = null;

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

  React.useEffect(() => {
    if (!streamId) return;
    // reset to seed messages on stream change
    setMessages(SEED_MESSAGES);
    setReactions([]);
    if (!socket) return;
    try {
      socket.emit("stream:join", { streamId, userId: "you", name: "You" });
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
          const myRecent = prev.filter((m) => m.userId === "you");
          return [...serverMsgs, ...myRecent];
        });
      }
    };
    const onMessage = (data: any) => {
      if (data?.streamId !== streamId) return;
      setMessages((prev) => {
        // Dedupe: skip if this is our own optimistic message echoed back
        if (data.userId === "you") {
          const exists = prev.some(
            (m) => m.userId === "you" && m.content === data.content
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
      setReactions((prev) => [...prev, { emoji: data.emoji, userId: data.userId }]);
    };

    socket.on("stream:history", onHistory);
    socket.on("stream:message", onMessage);
    socket.on("stream:reaction", onReaction);

    return () => {
      try {
        socket.emit("stream:leave", { streamId, userId: "you" });
      } catch {
        /* ignore */
      }
      socket.off("stream:history", onHistory);
      socket.off("stream:message", onMessage);
      socket.off("stream:reaction", onReaction);
    };
  }, [socket, streamId]);

  const sendMessage = (content: string) => {
    if (!content.trim()) return;
    const msg: StreamChatMessage = {
      id: `m${Date.now()}`,
      userId: "you",
      name: "You",
      content: content.trim(),
      timestamp: Date.now(),
    };
    // Optimistic: show immediately regardless of socket state
    setMessages((prev) => [...prev, msg]);
    if (socket) {
      try {
        socket.emit("stream:message", {
          streamId,
          userId: "you",
          name: "You",
          content: content.trim(),
        });
      } catch {
        /* ignore */
      }
    }
  };

  const sendReaction = (emoji: string) => {
    setReactions((prev) => [...prev, { emoji, userId: "you" }]);
    if (socket) {
      try {
        socket.emit("stream:reaction", { streamId, userId: "you", emoji });
      } catch {
        /* ignore */
      }
    }
  };

  return { messages, reactions, sendMessage, sendReaction };
}

