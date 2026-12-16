---
title: "Module Federation State Sharing in Next.js"
date: "2026-12-16"
tags: ["Next.js", "Module Federation", "Micro-Frontends"]
---

![Module Federation State Sharing in Next.js](./images/2026-12-16-0618-micro-frontends-module-federation-nextjs.png)

## The Problem

Splitting a massive monolith into Next.js micro-frontends sounds great until you try to share state. React Context boundaries stop cold at the runtime edge. When Host and Remote apps load separate React instances, sharing state via props or standard context results in undefined errors, hydration mismatches, and broken event listeners.

## Why It Matters

Independent deployments speed up teams, but isolated state forces awkward cross-app prop drilling via postMessage or brittle URL query parameters. This degrades user experience with sluggish navigation and out-of-sync UI components. To make micro-frontends practical, you need a way for separate Next.js builds to talk to each other without sharing a single build-time dependency graph.

## Production Pattern

The most reliable approach relies on Webpack 5 Module Federation combined with a singleton event bus package exposed by the host. By treating the state layer as a shared external module, both apps read from and write to the same memory reference at runtime.

```typescript
// shared-store/store.ts
import { createStore } from 'zustand';

export const globalStore = createStore((set) => ({
  user: null,
  setUser: (user) => set({ user }),
}));
```

Configure your next.config.js to expose this store:

```javascript
new NextFederationPlugin({
  name: 'host',
  remotes: { remote: 'remote@http://localhost:3001/_next/static/chunks/remoteEntry.js' },
  shared: {
    zustand: { singleton: true, requiredVersion: false },
  },
})
```

## Edge Cases

Version mismatch is the silent killer. If Host uses Zustand v4 and Remote pulls v5 via independent package resolutions, the singleton guarantee breaks. Enforce shared dependencies in the federation config. Watch out for SSR hydration mismatches; state synchronized on the client must match the initial server payload, or you will trigger React re-hydration errors.

## TL;DR

Do not pass state across Next.js micro-frontends through the DOM or URL. Expose a singleton state container via Module Federation, enforce strict dependency version matching, and isolate runtime boundaries.
