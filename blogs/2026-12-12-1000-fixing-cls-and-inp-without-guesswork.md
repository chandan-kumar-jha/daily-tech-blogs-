---
title: "Fixing CLS and INP Without Guesswork"
date: "2026-12-12"
tags: ["Performance", "Core Web Vitals", "JavaScript"]
---

![Fixing CLS and INP Without Guesswork](./images/2026-12-12-1000-fixing-cls-and-inp-without-guesswork.png)

## The Problem

Core Web Vitals dictate search ranking and user retention. Yet, teams still optimize Cumulative Layout Shift (CLS) and Interaction to Next Paint (INP) via trial and error. Guessing which component causes a layout shift or what handler blocks the main thread wastes engineering cycles and degrades user experience.

## Why It Matters

When a user clicks a button and experiences a frozen UI, they abandon the session. INP measures the latency of all interactions throughout the page lifecycle, flagging slow event handlers. Meanwhile, CLS tracks unexpected layout movement caused by late-loading assets lacking explicit dimensions. Both metrics require instrumentation, not intuition, to resolve permanently.

## Production Pattern

Stop guessing layout bounds and main thread congestion. Use explicit aspect ratios in CSS and `requestAnimationFrame` or the `scheduler` API for state updates.

```javascript
// Defer expensive work to keep INP low
function handleInput(event) {
  requestAnimationFrame(() => {
    updateState(event.target.value);
  });
}
```

For CLS, reserve space explicitly via CSS containment:

```css
.banner-container {
  aspect-ratio: 16 / 9;
  contain: layout size style;
}
```

## Edge Cases

Dynamic content injection remains the primary trap for CLS. When rendering ads or embeds, wrap them in a fixed-height container matching the expected payload. For INP, be wary of third-party scripts that monopolize the main thread during long tasks. Isolate them using Web Workers or `scheduler.postTask()` with appropriate priorities.

## TL;DR

Instrument your metrics with PerformanceObserver. Fix CLS by setting explicit CSS dimensions and aspect ratios. Fix INP by yielding back to the main thread during heavy computations and breaking down long tasks.
