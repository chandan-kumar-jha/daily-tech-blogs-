---
title: "Cross-Platform Web Extensions with Plasmo"
date: "2026-12-27"
tags: ["Plasmo", "TypeScript", "React", "Manifest V3"]
---

![Cross-Platform Web Extensions with Plasmo](./images/2026-12-27-1001-cross-platform-web-extensions-plasmo-react.png)

## The Problem

Building browser extensions traditionally means dealing with fragmented manifest versions, vendor-specific APIs, and painful build toolchain setups. Target both Chrome (Manifest V3) and Firefox, and you are immediately maintaining separate build scripts, juggling background script differences (Service Workers vs. Background Pages), and writing custom polyfills just to keep a popup rendering the same React code.

Legacy setups rely on raw Webpack or Vite configurations glued together with shell scripts. When extension APIs diverge or browser vendors update storage mechanics, your build pipeline breaks. This friction slows down feature delivery and introduces platform-specific bugs that only surface in production.

## Why It Matters

Extension development requires strict adherence to security policies, isolated execution contexts, and asynchronous messaging between content scripts, background workers, and popup UI. Without a unified framework, teams waste engineering cycles on build configurations rather than core product logic.

Plasmo solves this by acting like Next.js for browser extensions. It abstracts away manifest generation, provides first-class TypeScript support, handles live reloading out of the box, and manages React roots cleanly across shadow DOM boundaries. 

## Production Pattern

Structuring a Plasmo project keeps your codebase clean and predictable. Place your UI entry points in the root directories, and let the compiler handle bundle splitting for background workers and injection scripts.

```typescript
import type { PlasmoCSConfig } from "plasmo"

export const config: PlasmoCSConfig = {
  matches: ["https://*.example.com/*"],
  run_at: "document_start"
}

export default function ContentScript() {
  return (
    <div className="fixed bottom-4 right-4 z-50">
      <span className="bg-black text-white p-2 rounded">
        Injected via Plasmo
      </span>
    </div>
  )
}
```

This component automatically injects into the specified domain utilizing an isolated React root. You avoid global CSS pollution by leveraging shadow DOM encapsulation, ensuring your extension styles never break host page layouts.

## Edge Cases

Cross-browser compatibility brings subtle traps. Firefox enforces strict CSP rules on background scripts, while Chrome fully embraces Service Workers. When using storage APIs, always wrap calls in the `@plasmohq/storage` abstraction layer to handle sync vs. local state differences cleanly across browser boundaries.

Another common pitfall is hot-reloading content scripts during active debugging. Ensure your build watcher properly invalidates extension contexts, or build a robust reconnection strategy for long-lived runtime message ports.

## TL;DR

Stop writing custom build scripts for browser extensions. Use Plasmo, React, and TypeScript to maintain a single codebase that targets Chrome, Firefox, and Edge with zero configuration overhead.
