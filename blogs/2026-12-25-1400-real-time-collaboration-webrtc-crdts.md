---
title: "Real-Time Collaboration: WebRTC + CRDTs"
date: "2026-12-25"
tags: ["TypeScript", "WebRTC", "CRDT", "Yjs"]
---

![Real-Time Collaboration: WebRTC + CRDTs](./images/2026-12-25-1400-real-time-collaboration-webrtc-crdts.png)

## The Problem

Building collaborative software usually starts with a central database and a WebSocket relay. Multiple clients emit state changes, the server attempts to resolve conflicts using database locks or timestamps, and broadcasts the result. Under high concurrency, this architecture degrades rapidly. Network latency spikes, database write queues overflow, and if the server drops, real-time collaboration halts entirely for every connected user.

## Why It Matters

Centralized coordination models scale poorly as user bases grow. Routing every keystroke or object mutation through a single server region introduces unnecessary round-trip latency. Furthermore, modern users expect offline support and instantaneous local feedback. Forcing a round-trip to a central server before rendering a local edit introduces noticeable input lag, destroying the perception of real-time fluidity.

## Production Pattern

To eliminate server bottlenecks entirely, combine WebRTC for peer-to-peer data channels with Conflict-Free Replicated Data Types (CRDTs) handled by Yjs. Clients connect directly via WebRTC data channels, exchanging binary CRDT updates without hitting an application server.

```typescript
import * as Y from 'yjs';
import { WebrtcProvider } from 'y-webrtc';

export function initCollaboration(room: string) {
  const ydoc = new Y.Doc();
  const provider = new WebrtcProvider(room, ydoc, {
    signaling: ['wss://signaling.example.com']
  });
  
  const yText = ydoc.getText('shared-editor');
  
  return { ydoc, yText, provider };
}
```

In this setup, the signaling server is only used initially to exchange WebRTC SDP offers and answers. Once the direct peer-to-peer data channel is established, all state synchronization flows directly between clients. Yjs guarantees mathematical convergence, meaning regardless of network packet reordering, all peers eventually compute the exact same state.

## Edge Cases

Peer-to-peer topologies faceNAT traversal limitations. Relying strictly on direct WebRTC connections will fail for clients behind symmetric NATs or restrictive corporate firewalls. A production deployment requires fallback STUN and TURN servers, typically managed via coturn or a managed WebRTC infrastructure provider. Additionally, large state histories require garbage collection or state vector pruning to prevent memory bloat during long-running editing sessions.

## TL;DR

Combine WebRTC data channels with Yjs CRDTs in TypeScript to build decentralized, offline-first collaborative apps that bypass central server bottlenecks and guarantee conflict-free state merging.
