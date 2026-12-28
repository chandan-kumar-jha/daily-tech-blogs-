---
title: "Offline-First Next.js: IndexedDB & Sync"
date: "2026-12-28"
tags: ["Next.js", "IndexedDB", "Service Workers", "Offline First"]
---

![Offline-First Next.js: IndexedDB & Sync](./images/2026-12-28-1001-offline-first-nextjs-indexeddb-background-sync.png)

## The Problem

Modern web applications assume a permanent, high-speed connection. When a user loses connectivity in a Next.js app during a mutation, standard fetch requests fail. State gets out of sync, user inputs disappear, and error boundaries catch unhandled promise rejections. Relying solely on server-side mutations creates brittle user experiences that break the moment a network drops.

## Why It Matters

Users do not care if Wi-Fi dropped; they expect their data to persist. In e-commerce, SaaS dashboards, and field data tools, a dropped request means lost revenue or corrupted state. While Next.js excels at server-side rendering and routing, handling client-side mutations offline requires bridging browser storage APIs with Service Workers. Without a durable local outbox pattern, client state and server state permanently diverge.

## Production Pattern

To build a robust offline-first architecture in Next.js, use IndexedDB via a lightweight wrapper for local persistence, combined with the Background Sync API managed by a custom Service Worker.

```typescript
// lib/offlineQueue.ts
import { openDB } from 'idb';

export async function enqueueMutation(endpoint: string, payload: unknown) {
  const db = await openDB('AppStore', 1, {
    upgrade(db) {
      db.createObjectStore('outbox', { keyPath: 'id', autoIncrement: true });
    },
  });

  await db.add('outbox', { endpoint, payload, timestamp: Date.now() });
  
  if ('serviceWorker' in navigator && 'SyncManager' in window) {
    const reg = await navigator.serviceWorker.ready;
    await reg.sync.register('sync-mutations');
  }
}
```

In your Service Worker, listen for the sync event to process the queue sequentially when connectivity returns:

```javascript
// public/sw.js
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-mutations') {
    event.waitUntil(processOutbox());
  }
});

async function processOutbox() {
  // Open IDB, fetch pending items, execute requests against Next.js API routes
}
```

## Edge Cases

Handling offline state introduces concurrency conflicts. What happens if a resource is updated on the server while the client was offline? Implement Last-Write-Wins timestamps or operational transformations on your API routes. Furthermore, ensure your IndexedDB storage quota does not exceed browser limits by pruning successfully synced records immediately. Handle optimistic UI updates carefully so reverted mutations do not flash incorrect states to the user.

## TL;DR

Stop letting dropped connections break user actions. Store mutations locally in IndexedDB, trigger a Service Worker background sync event, and process queued requests sequentially when connectivity resumes.
