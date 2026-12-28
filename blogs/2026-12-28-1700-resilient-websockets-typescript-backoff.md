---
title: "Resilient WebSockets with Exponential Backoff in TypeScript"
date: "2026-12-28"
tags: ["TypeScript", "WebSockets", "Architecture", "Resilience"]
---

![Resilient WebSockets with Exponential Backoff in TypeScript](./images/2026-12-28-1700-resilient-websockets-typescript-backoff.png)

## The Problem

Real-time feeds break. Network cables get unplugged, proxies timeout, and load balancers restart. When a WebSocket connection drops, the naive engineering reaction is to immediately reconnect in a tight loop. 

If you have 10,000 active clients and your backend restarts, a naive `setTimeout(connect, 1000)` instantly triggers a distributed denial-of-service attack against your own infrastructure. The server comes back up, accepts connections for two seconds, gets crushed by the retry storm, and crashes again.

## Why It Matters

Cascading failures destroy user experience and burn cloud budgets. Without an intelligent reconnection strategy, client apps drain mobile batteries, saturate network interfaces, and lock up event loops trying to parse out-of-order messages during recovery phases.

Production systems demand predictability. We need a stateful client wrapper that handles exponential backoff, adds cryptographic jitter to spread out reconnection spikes, queues outbound messages during network partitions, and gracefully cleans up event listeners to prevent memory leaks.

## Production Pattern

Here is a robust TypeScript implementation of a resilient WebSocket client featuring exponential backoff, jitter, and message queuing.

```typescript
export class ResilientWebSocket {
  private ws: WebSocket | null = null;
  private attempts = 0;
  private queue: string[] = [];
  private isClosedManually = false;

  constructor(private url: string) {}

  public connect() {
    this.ws = new WebSocket(this.url);
    
    this.ws.onopen = () => {
      this.attempts = 0;
      this.flushQueue();
    };

    this.ws.onclose = () => {
      if (this.isClosedManually) return;
      
      const jitter = Math.random() * 200;
      const delay = Math.min(
        1000 * Math.pow(2, this.attempts) + jitter,
        30000
      );
      
      this.attempts++;
      setTimeout(() => this.connect(), delay);
    };
  }

  public send(data: string) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(data);
    } else {
      this.queue.push(data);
    }
  }

  private flushQueue() {
    while (this.queue.length > 0 && this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(this.queue.shift()!);
    }
  }
}
```

## Edge Cases

Handling reconnections introduces subtle state synchronization bugs. 

First, consider stale mutations. If a user performs actions while offline, blindly flushing the outbound queue upon reconnection can trigger race conditions. Implement sequence IDs or idempotency keys on your payloads.

Second, manage heartbeat timeouts. Standard TCP keep-alives are too slow for real-time applications. Implement application-level ping/pong frames every 15 seconds. If a pong is missing, forcefully terminate the socket and trigger your backoff logic.

Third, ensure singleton guarantees. Never let component re-renders instantiate multiple background WebSocket clients. Lift the socket lifecycle into a React context, a singleton service, or a dedicated Web Worker.

## TL;DR

Never use fixed-interval reconnection timers for WebSockets. Always combine exponential backoff with randomized jitter to prevent thundering herd problems. Queue outbound messages during disconnects, and implement application-layer heartbeat checks to detect dead TCP connections early.
