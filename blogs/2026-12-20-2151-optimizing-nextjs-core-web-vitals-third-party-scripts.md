---
title: "Optimizing Next.js Core Web Vitals with Third-Party Scripts"
date: "2026-12-20"
tags: ["Next.js", "Core Web Vitals", "Performance"]
---

![Optimizing Next.js Core Web Vitals with Third-Party Scripts](./images/2026-12-20-2151-optimizing-nextjs-core-web-vitals-third-party-scripts.png)

## The Problem

Third-party scripts like analytics, chat widgets, and marketing pixels are notorious for degrading runtime performance. When injected directly into the main thread during initial page load, they compete with React hydration and critical JavaScript execution. This direct competition results in inflated Total Blocking Time (TBT) and poor Interaction to Next Paint (INP) scores, frustrating users who try to interact with the page before it is truly idle.

## Why It Matters

Core Web Vitals directly impact search engine rankings and user retention. When a marketing pixel executes synchronously in the head tag, it locks the main thread. This delay prevents browser event handlers from firing, causing clicks and taps to register sluggishly. In production metrics, this manifests as a failing INP score, directly correlating with lower conversion rates and poor user experience.

## Production Pattern

Next.js provides the built-in `next/script` component to manage third-party asset loading strategies. By shifting from standard HTML script tags to the `lazyOnload` strategy, execution is deferred until after all network requests and primary page hydration complete.

```tsx
import Script from 'next/script'

export default function Analytics() {
  return (
    <Script
      src="https://analytics.example.com/script.js"
      strategy="lazyOnload"
      onLoad={() => console.log('Loaded')}
    />
  )
}
```

## Edge Cases

While `lazyOnload` works well for analytics, certain third-party scripts require earlier execution. For example, A/B testing tools or critical error trackers might cause visual flicker if deferred too long. For these assets, use `afterInteractive` combined with careful monitoring. Always audit your bundle using Chrome DevTools Coverage and the Lighthouse CI to ensure deferred scripts do not inadvertently trigger layout shifts when they finally execute.

## TL;DR

Never drop raw script tags into a Next.js application. Use `next/script` with `strategy="lazyOnload"` or `afterInteractive` to keep the main thread clear, protect your INP score, and ensure smooth user interactions.
