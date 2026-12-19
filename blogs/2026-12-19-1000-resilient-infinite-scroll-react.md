---
title: "Resilient Infinite Scroll: IO + Virtualization"
date: "2026-12-19"
tags: ["React", "Performance", "Virtualization"]
---

![Resilient Infinite Scroll: IO + Virtualization](./images/2026-12-19-1000-resilient-infinite-scroll-react.png)

## The Problem

Standard infinite scroll implementations in React usually suffer from a fatal architectural flaw: unchecked DOM growth. Every time a user scrolls down, new items append to the array, rendering thousands of nodes into the document tree. As the array grows past a few thousand elements, browser layout thrashing starts, garbage collection pauses spike, and scroll position jumps occur. Memory consumption climbs linearly, eventually leading to tab crashes on mobile devices.

## Why It Matters

Users expect instant responsiveness. When memory usage climbs past 500MB and the DOM tree exceeds 10,000 nodes, style recalibration and layout passes take longer than the 16.6ms frame budget. This manifests as dropped frames, jank during fast flings, and unpredictable scroll anchoring. Relying solely on scroll event listeners without throttling or debouncing compounds the issue by hammering state setters on every pixel scrolled.

## Production Pattern

To build a bulletproof infinite scroll, we decouple network fetching from scroll position using the `IntersectionObserver` API, and solve rendering overhead by virtualizing the visible viewport using a windowing strategy.

```tsx
import { useRef, useState, useEffect } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';

export function InfiniteList({ fetchMore, data, hasMore }) {
  const loaderRef = useRef(null);
  const parentRef = useRef(null);

  const rowVirtualizer = useVirtualizer({
    count: data.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 50,
  });

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && hasMore) {
        fetchMore();
      }
    }, { threshold: 0.1 });

    if (loaderRef.current) observer.observe(loaderRef.current);
    return () => observer.disconnect();
  }, [fetchMore, hasMore]);

  return (
    <div ref={parentRef} className="h-[600px] overflow-auto">
      <div style={{ height: `${rowVirtualizer.getTotalSize()}px`, position: 'relative' }}>
        {rowVirtualizer.getVirtualItems().map(virtualRow => (
          <div
            key={virtualRow.key}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              transform: `translateY(${virtualRow.start}px)`,
            }}
          >
            {data[virtualRow.index].name}
          </div>
        ))}
      </div>
      <div ref={loaderRef} className="h-10" />
    </div>
  );
}
```

## Edge Cases

Several hidden traps await developers when implementing this pattern:

1. **Dynamic Item Heights**: If list items have variable heights (e.g., user-generated comments with images), measuring items upfront is impossible. Use dynamic measurement caching via ResizeObserver to update offsets asynchronously without triggering infinite loop renders.
2. **Rapid Re-triggering**: Intersection Observer can fire multiple times before the async fetch resolves. Guard your fetch state with an `isLoading` ref or boolean flag.
3. **Scroll Restoration**: Browser back-button navigation often restores stale scroll positions against an empty virtualized container. Maintain scroll offsets in session storage and restore them post-hydration.

## TL;DR

Stop appending unlimited DOM nodes. Pair Intersection Observer for trigger management with TanStack Virtual (or similar windowing libs) to maintain a constant, lightweight DOM footprint and guarantee 60 FPS performance.
