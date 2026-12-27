---
title: "Debugging SPAs: Heap Snapshots & Leaks"
date: "2026-12-27"
tags: ["Memory Leaks", "Chrome DevTools", "JavaScript", "Performance"]
---

![Debugging SPAs: Heap Snapshots & Leaks](./images/2026-12-27-1400-debugging-memory-leaks-chrome-devtools-heap-snapshots.png)

## The Problem

Single-page applications often run continuously for hours or days. Over time, users notice gradual performance degradation, frame drops during animations, and eventually, the dreaded browser tab crash caused by an Out-Of-Memory error. These silent killers are memory leaks.

In component-based architectures like React, Vue, or Angular, a memory leak typically manifests when a component unmounts from the virtual DOM, but references to its real DOM nodes, closures, or event listeners persist in memory. Because a strong reference still points to these objects, the garbage collector cannot sweep them away.

## Why It Matters

Garbage collection in JavaScript is automatic, but it is not magic. The engine frees memory only when an object becomes entirely unreachable from the root execution context. 

When you mount and unmount a widget 50 times during a user session and forget to remove global subscriptions, you retain 50 copies of that component subtree in memory. This balloons the heap size, triggers frequent and aggressive garbage collection pauses, and stutters your main thread. Users experience sluggish interactions, battery drain, and page unresponsiveness.

## Production Pattern

To hunt down these allocations, we rely on Chrome DevTools Memory panel. 

1. Open DevTools and navigate to the Memory tab.
2. Take a initial Heap Snapshot while the app is in a stable state.
3. Perform the leaky interaction (e.g., open and close a modal three times).
4. Take a second Heap Snapshot.
5. Change the perspective dropdown from 'Summary' to 'Comparison' and select the first snapshot as the baseline.

Look for constructors marked as `Detached HTMLDivElement` or custom component classes with positive allocated delta counts. Expand the retainer tree to find what holds the reference.

```javascript
// Production pattern for subscriptions
import { useEffect } from 'react';

export function useTelemetry(id) {
  useEffect(() => {
    const handler = (e) => track(id, e);
    window.addEventListener('scroll', handler);
    
    // Always return cleanup to break retainer chain
    return () => {
      window.removeEventListener('scroll', handler);
    };
  }, [id]);
}
```

## Edge Cases

Simple event listeners are easy to spot, but modern SPAs hide references in complex topologies:

* **Closures capturing lexical scopes:** An inner function referencing a large outer object will retain that entire scope, even if only a single primitive was needed.
* **Third-party library state:** Registering component methods inside global singleton stores without unregistering callbacks on teardown.
* **DOM references in Web Workers or cache stores:** Storing detached nodes inside global maps or IndexedDB wrappers.

Always verify cleanup logic inside useEffect return statements, componentWillUnmount, or Vue's onUnmounted lifecycle hooks.

## TL;DR

Memory leaks in SPAs degrade rendering performance and crash browser tabs. Use Chrome DevTools Comparison heap snapshots to find detached DOM nodes. Always clean up global event listeners, timers, and external subscriptions inside component teardown hooks.
