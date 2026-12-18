---
title: "Production-Grade React WebSockets: Reconnect & Heartbeats"
date: "2026-12-18"
tags: ["React", "WebSockets", "TypeScript", "Frontend Architecture"]
---

![Production-Grade React WebSockets: Reconnect & Heartbeats](./images/2026-12-18-1000-react-websockets-reconnection-heartbeat-hook.png)

## The Problem

Standard `useEffect` implementations of WebSockets fail silently in production. When a network partition occurs, the browser socket often stays open in a `CONNECTING` or stuck state without firing `onclose`. Worse, load balancers drop idle TCP connections after 60 seconds of silence, leaving your frontend completely blind to server disconnection.

## Why It Matters

If you build real-time dashboards, collaborative editors, or trading feeds, silent WebSocket failures destroy user data integrity. A naive hook causes race conditions during rapid re-renders, floods the server with aggressive reconnection loops during outages, and leaks event listeners on unmount. Without a heartbeat mechanism, stale connections consume server file descriptors indefinitely.

## Production Pattern

A production-grade WebSocket hook requires three core primitives: useRef-backed socket stability to prevent closure capture, exponential backoff with jitter to prevent DDOSing your own backend during recovery, and a bidirectional heartbeat timer.

```typescript
import { useEffect, useRef, useState, useCallback } from 'react';

interface UseWebSocketOptions {
  url: string;
  heartbeatInterval?: number;
  maxRetries?: number;
}

export function useWebSocket({ url, heartbeatInterval = 30000, maxRetries = 5 }: UseWebSocketOptions) {
  const [isConnected, setIsConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const retriesRef = useRef(0);

  const cleanup = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (wsRef.current) wsRef.current.close();
  };

  const connect = useCallback(() => {
    cleanup();
    const ws = new WebSocket(url);
    wsRef.current = ws;

    ws.onopen = () => {
      setIsConnected(true);
      retriesRef.current = 0;
      timerRef.current = setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: 'PING' }));
        }
      }, heartbeatInterval);
    };

    ws.onclose = () => {
      setIsConnected(false);
      if (retriesRef.current < maxRetries) {
        const jitter = Math.random() * 1000;
        const delay = Math.min(1000 * Math.pow(2, retriesRef.current), 30000) + jitter;
        retriesRef.current++;
        setTimeout(connect, delay);
      }
    };
  }, [url, heartbeatInterval, maxRetries]);

  useEffect(() => {
    connect();
    return cleanup;
  }, [connect]);

  return { isConnected };
}
```

## Edge Cases

Handling edge cases separates junior code from robust architecture. First, component unmounting while a retry timeout is pending will trigger state updates on unmounted components if not cleared via cleanup functions. Second, server-side scaling introduces sticky session requirements; ensure your reconnect logic handles HTTP 401/403 tokens that expire mid-session by injecting dynamic auth headers via subprotocols or query parameters.

## TL;DR

Never rely on raw `WebSocket` constructors inside standard `useEffect`. Wrap state in refs, implement exponential backoff with randomized jitter, and enforce a ping-pong heartbeat to instantly drop dead network sockets.
