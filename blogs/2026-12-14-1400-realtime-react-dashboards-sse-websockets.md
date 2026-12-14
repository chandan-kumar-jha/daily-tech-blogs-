---
title: "Real-Time React Dashboards: SSE over WebSockets"
date: "2026-12-14"
tags: ["React", "SSE", "WebSockets", "Performance"]
---

![Real-Time React Dashboards: SSE over WebSockets](./images/2026-12-14-1400-realtime-react-dashboards-sse-websockets.png)

## The Problem

Building real-time monitoring dashboards often defaults to two anti-patterns: aggressive HTTP polling or over-engineered WebSockets. Polling floods your server with redundant requests, saturating network bandwidth and causing UI jank when state updates collide with garbage collection pauses. WebSockets solve this, but introduce unnecessary bidirectional complexity when your dashboard only requires a unidirectional data pipe from server to client.

## Why It Matters

Server-Sent Events (SSE) offer a native browser standard utilizing standard HTTP connections. Because SSE runs over HTTP/2, it multiplexes streams cleanly without exhausting socket pools. Furthermore, it includes built-in automatic reconnection logic and event ID tracking. If a client drops offline momentarily, the browser negotiates the last received event ID upon reconnection, preventing data gaps without custom client-side buffering logic.

## Production Pattern

Implementing a robust SSE hook in React requires managing connection lifecycle states, error boundaries, and cleanup routines. Below is a resilient pattern using the native `EventSource` API.

```tsx
import { useEffect, useState } from 'react';

export function useEventSource<T>(url: string) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<Event | null>(null);

  useEffect(() => {
    const eventSource = new EventSource(url);

    eventSource.onmessage = (event) => {
      const parsed: T = JSON.parse(event.data);
      setData(parsed);
    };

    eventSource.onerror = (err) => {
      setError(err);
    };

    return () => {
      eventSource.close();
    };
  }, [url]);

  return { data, error };
}
```

## Edge Cases

Production SSE implementations face specific infrastructure hurdles. Load balancers like Nginx or AWS ALB often buffer HTTP response streams by default. You must explicitly disable proxy buffering using headers (`X-Accel-Buffering: no`) to ensure events flush instantly to the client. Additionally, idle connection timeouts can terminate long-lived HTTP requests. Configure your upstream server to emit periodic heartbeat comments (e.g., `:ping

`) to keep proxy tiers alive.

## TL;DR

Use Server-Sent Events instead of WebSockets for read-heavy real-time feeds. They leverage standard HTTP infrastructure, provide automatic reconnection, and eliminate bidirectional protocol overhead.
