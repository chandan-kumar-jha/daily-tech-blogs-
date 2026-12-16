---
title: "Offline-First Architectures: IndexedDB & Sync Queues"
date: "2026-12-16"
tags: ["IndexedDB", "ServiceWorkers", "OfflineFirst"]
---

![Offline-First Architectures: IndexedDB & Sync Queues](./images/2026-12-16-2111-offline-first-indexeddb-service-workers-sync-queue.png)

## The Problem

Network reliability is an illusion. Mobile connections drop in elevators, subways, and conference basements. When a user submits a form or updates a record while offline, naive client applications throw an unhandled fetch error, destroying user input and breaking application trust.

Relying on standard REST calls wrapped in basic try/catch blocks is not enough. If the browser tab closes before connectivity returns, unpersisted state vanishes forever.

## Why It Matters

Users expect native-level reliability from modern web applications. An offline-first architecture shifts the persistence paradigm. Instead of assuming the network is always available, applications must treat local storage as the single source of truth and defer synchronization until conditions allow.

Implementing this requires coordinating three distinct browser APIs: IndexedDB for structured client storage, Service Workers for request interception and background processing, and a transactional Sync Queue to guarantee eventual consistency without race conditions.

## Production Pattern

To build a robust offline engine, isolate write operations into a local queue before attempting network transmission. Use IndexedDB for asynchronous, transactional storage that scales beyond localStorage limits.

```javascript
// Sync engine transaction handler
export async function processSyncQueue() {
  const tx = db.transaction('syncQueue', 'readwrite');
  const store = tx.objectStore('syncQueue');
  const requests = await store.getAll();

  for (const req of requests) {
    try {
      const response = await fetch(req.url, {
        method: req.method,
        headers: req.headers,
        body: JSON.stringify(req.payload)
      });

      if (response.ok) {
        await store.delete(req.id);
      }
    } catch (err) {
      // Network remains down, abort loop
      break;
    }
  }
}
```

When a mutation occurs, write it to IndexedDB first. If online, trigger immediate sync. If offline, register a background sync event or listen for the `online` window event to drain the queue.

## Edge Cases

Handling offline states introduces complex conflict resolution challenges. Consider a scenario where a record is modified locally while offline, and simultaneously updated on the server by another client.

1. **Idempotency**: Ensure all queued mutation endpoints are idempotent using unique UUIDs. Retrying a failed payment or data insert must not create duplicate records.
2. **Schema Migrations**: IndexedDB schema changes require careful versioning. Always write explicit upgrade scripts to prevent data loss during client-side updates.
3. **Storage Eviction**: Browsers can evict IndexedDB storage under heavy disk pressure. Implement Storage Manager API checks and warn users if persistence is denied.

## TL;DR

Stop letting network drops destroy user data. Write mutations to IndexedDB first, orchestrate retries via a transactional sync queue, and let Service Workers handle background synchronization for true offline resilience.
