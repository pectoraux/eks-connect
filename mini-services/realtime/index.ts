import { createServer } from 'http'
import { Server } from 'socket.io'

// ---------------------------------------------------------------------------
// Eks Connect realtime mini-service
// ---------------------------------------------------------------------------
// Gateway rules (CRITICAL):
//   - Socket.IO server MUST use `path: "/"` (Caddy forwards based on path).
//   - Fixed port 3003 (do NOT use env PORT).
//   - CORS origin "*", methods GET/POST.
// ---------------------------------------------------------------------------

const PORT = 3003

const httpServer = createServer()
const io = new Server(httpServer, {
  // DO NOT change the path, it is used by Caddy to forward the request to the
  // correct port.
  path: '/',
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
  pingTimeout: 60000,
  pingInterval: 25000,
})

// ---------------------------------------------------------------------------
// Types & in-memory state
// ---------------------------------------------------------------------------

type PresenceStatus =
  | 'online'
  | 'away'
  | 'reading'
  | 'watching'
  | 'researching'
  | 'working'
  | 'available'
  | 'dnd'
  | 'invisible'

interface PresenceUser {
  userId: string
  name: string
  handle: string
  avatar: string
  status: PresenceStatus
}

interface StreamMessage {
  id: string
  streamId: string
  userId: string
  name: string
  content: string
  timestamp: string
}

interface StreamReaction {
  id: string
  streamId: string
  userId: string
  emoji: string
  timestamp: string
}

interface StreamTab {
  streamId: string
  title: string
  domain: string
  url: string
  timestamp: string
}

interface FeedBrowsing {
  userId: string
  name: string
  domain: string
  title: string
  visibility: 'public' | 'friends' | 'private'
  timestamp: string
}

// socketId -> presence user
const users = new Map<string, PresenceUser>()

// streamId -> messages (capped at 50)
const streamMessages = new Map<string, StreamMessage[]>()

// track which streams a socket has joined so we can clean up on disconnect
const socketStreams = new Map<string, Set<string>>()

const MAX_MESSAGES_PER_STREAM = 50

const generateId = () => Math.random().toString(36).slice(2, 11)
const nowIso = () => new Date().toISOString()
const streamRoom = (streamId: string) => `room:stream:${streamId}`

/** Returns the messages for a stream, seeding 2 welcome messages on first access. */
function getOrCreateStreamMessages(streamId: string): StreamMessage[] {
  let messages = streamMessages.get(streamId)
  if (!messages) {
    messages = [
      {
        id: generateId(),
        streamId,
        userId: 'system',
        name: 'Eks',
        content: `Welcome to stream ${streamId} — say hi to the room.`,
        timestamp: nowIso(),
      },
      {
        id: generateId(),
        streamId,
        userId: 'system',
        name: 'Eks',
        content: 'Be kind, stay curious, and respect each other\'s privacy.',
        timestamp: nowIso(),
      },
    ]
    streamMessages.set(streamId, messages)
  }
  return messages
}

function pushStreamMessage(streamId: string, message: StreamMessage): StreamMessage[] {
  const messages = getOrCreateStreamMessages(streamId)
  messages.push(message)
  // cap at MAX_MESSAGES_PER_STREAM, drop oldest
  if (messages.length > MAX_MESSAGES_PER_STREAM) {
    messages.splice(0, messages.length - MAX_MESSAGES_PER_STREAM)
  }
  return messages
}

function broadcastPresence(): void {
  const onlineUsers = Array.from(users.values())
  io.emit('presence:update', { users: onlineUsers })
}

// ---------------------------------------------------------------------------
// Connection handler
// ---------------------------------------------------------------------------

io.on('connection', (socket) => {
  console.log(`[realtime] socket connected: ${socket.id}`)
  socketStreams.set(socket.id, new Set())

  // ---- presence -----------------------------------------------------------

  socket.on('presence:join', (payload: Partial<PresenceUser> & { userId: string }) => {
    const { userId, name, handle, avatar, status } = payload || ({} as any)
    if (!userId) {
      console.warn(`[realtime] presence:join missing userId from ${socket.id}`)
      return
    }

    const user: PresenceUser = {
      userId,
      name: name ?? '',
      handle: handle ?? '',
      avatar: avatar ?? '',
      status: (status as PresenceStatus) ?? 'online',
    }

    users.set(socket.id, user)
    console.log(`[realtime] presence:join ${user.name || user.userId} (${users.size} online)`)

    // Send the new joiner the current online roster directly.
    socket.emit('presence:update', { users: Array.from(users.values()) })
    // Broadcast updated roster to everyone else.
    socket.broadcast.emit('presence:update', { users: Array.from(users.values()) })
  })

  socket.on('presence:update', (payload: { userId: string; status: PresenceStatus }) => {
    const { userId, status } = payload || ({} as any)
    const user = users.get(socket.id)
    if (!user || user.userId !== userId) {
      // Be lenient: if socket's user matches, update; otherwise ignore.
      if (!user) return
    }
    if (user) {
      user.status = (status as PresenceStatus) ?? user.status
      users.set(socket.id, user)
      console.log(`[realtime] presence:update ${user.name || user.userId} -> ${user.status}`)
      broadcastPresence()
    }
  })

  // ---- streams ------------------------------------------------------------

  socket.on('stream:join', (payload: { streamId: string; userId: string; name: string }) => {
    const { streamId, userId, name } = payload || ({} as any)
    if (!streamId) return

    const room = streamRoom(streamId)
    socket.join(room)
    socketStreams.get(socket.id)?.add(streamId)
    console.log(`[realtime] stream:join ${name || userId} -> ${room}`)

    const messages = getOrCreateStreamMessages(streamId)
    socket.emit('stream:history', { streamId, messages })
  })

  socket.on('stream:message', (payload: { streamId: string; userId: string; name: string; content: string }) => {
    const { streamId, userId, name, content } = payload || ({} as any)
    if (!streamId || !content) return

    const message: StreamMessage = {
      id: generateId(),
      streamId,
      userId: userId ?? 'unknown',
      name: name ?? '',
      content,
      timestamp: nowIso(),
    }
    pushStreamMessage(streamId, message)
    io.to(streamRoom(streamId)).emit('stream:message', message)
    console.log(`[realtime] stream:message [${streamId}] ${name || userId}: ${content}`)
  })

  socket.on('stream:reaction', (payload: { streamId: string; userId: string; emoji: string }) => {
    const { streamId, userId, emoji } = payload || ({} as any)
    if (!streamId || !emoji) return

    const reaction: StreamReaction = {
      id: generateId(),
      streamId,
      userId: userId ?? 'unknown',
      emoji,
      timestamp: nowIso(),
    }
    io.to(streamRoom(streamId)).emit('stream:reaction', reaction)
    console.log(`[realtime] stream:reaction [${streamId}] ${userId}: ${emoji}`)
  })

  socket.on('stream:leave', (payload: { streamId: string; userId: string }) => {
    const { streamId, userId } = payload || ({} as any)
    if (!streamId) return
    const room = streamRoom(streamId)
    socket.leave(room)
    socketStreams.get(socket.id)?.delete(streamId)
    console.log(`[realtime] stream:leave ${userId || socket.id} <- ${room}`)
  })

  socket.on('stream:tab', (payload: { streamId: string; title: string; domain: string; url: string }) => {
    const { streamId, title, domain, url } = payload || ({} as any)
    if (!streamId) return

    const tab: StreamTab = {
      streamId,
      title: title ?? '',
      domain: domain ?? '',
      url: url ?? '',
      timestamp: nowIso(),
    }
    io.to(streamRoom(streamId)).emit('stream:tab', tab)
    console.log(`[realtime] stream:tab [${streamId}] ${domain} - ${title}`)
  })

  // ---- stream lifecycle (broadcast new/ended streams to all clients) -------

  socket.on('stream:created', (payload: { stream: any }) => {
    const { stream } = payload || ({} as any)
    if (!stream?.id) return
    // Broadcast to ALL clients except sender, so they see the new stream in their feed
    socket.broadcast.emit('stream:new', { stream })
    console.log(`[realtime] stream:created [${stream.id}] "${stream.title ?? ''}" by ${stream.streamer?.name ?? 'unknown'}`)
  })

  socket.on('stream:ended', (payload: { streamId: string }) => {
    const { streamId } = payload || ({} as any)
    if (!streamId) return
    io.emit('stream:ended', { streamId })
    console.log(`[realtime] stream:ended [${streamId}]`)
  })

  // ---- feed ---------------------------------------------------------------

  socket.on('feed:browsing', (payload: { userId: string; name: string; domain: string; title: string; visibility: 'public' | 'friends' | 'private' }) => {
    const { userId, name, domain, title, visibility } = payload || ({} as any)
    if (!userId) return

    const event: FeedBrowsing = {
      userId,
      name: name ?? '',
      domain: domain ?? '',
      title: title ?? '',
      visibility: visibility ?? 'friends',
      timestamp: nowIso(),
    }
    // For the demo we just broadcast globally; a real impl would filter by
    // friend graph and respect the `visibility` field per-recipient.
    io.emit('feed:browsing', event)
    console.log(`[realtime] feed:browsing ${name || userId} @ ${domain} (${visibility})`)
  })

  // ---- sanity check -------------------------------------------------------

  socket.on('test', (data: unknown) => {
    console.log('[realtime] test event:', data)
    socket.emit('test-response', {
      message: 'Eks Connect realtime service received test message',
      data,
      timestamp: nowIso(),
    })
  })

  // ---- disconnect / presence:leave ---------------------------------------

  socket.on('presence:leave', () => {
    const user = users.get(socket.id)
    users.delete(socket.id)
    console.log(`[realtime] presence:leave ${user?.name || user?.userId || socket.id}`)
    broadcastPresence()
  })

  socket.on('disconnect', () => {
    const user = users.get(socket.id)
    users.delete(socket.id)

    // Clean up any stream room memberships tracked server-side.
    const streams = socketStreams.get(socket.id)
    if (streams) {
      for (const streamId of streams) {
        socket.leave(streamRoom(streamId))
      }
      socketStreams.delete(socket.id)
    }

    if (user) {
      console.log(`[realtime] disconnected ${user.name || user.userId} (${users.size} online)`)
      broadcastPresence()
    } else {
      console.log(`[realtime] socket disconnected: ${socket.id}`)
    }
  })

  socket.on('error', (error: unknown) => {
    console.error(`[realtime] socket error (${socket.id}):`, error)
  })
})

// ---------------------------------------------------------------------------
// Boot & graceful shutdown
// ---------------------------------------------------------------------------

httpServer.listen(PORT, () => {
  console.log(`Eks Connect realtime service running on port ${PORT}`)
})

function shutdown(signal: string): void {
  console.log(`[realtime] received ${signal}, shutting down...`)
  io.close(() => {
    httpServer.close(() => {
      console.log('[realtime] server closed')
      process.exit(0)
    })
  })
}

process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('SIGINT', () => shutdown('SIGINT'))
