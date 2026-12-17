---
title: "React Grid Virtualization at Scale"
date: "2026-12-17"
tags: ["React", "Performance", "Frontend"]
---

![React Grid Virtualization at Scale](./images/2026-12-17-2252-react-grid-virtualization-millions-rows.png)

## The Problem

Rendering dense tabular data in React is a solved problem until scale breaks the DOM. When a product manager requests a data grid capable of displaying one million rows, the naive implementation—mapping over the entire array and rendering a DOM node for every single item—results in catastrophic failure. The browser chokes on layout thrashing, memory consumption spikes past hundreds of megabytes, and the main thread locks up during scroll events.

DOM nodes are not free. Each element carries layout, style, and event listener overhead. Rendering 1,000,000 nodes guarantees a frozen UI, failed garbage collection cycles, and unusable application performance.

## Why It Matters

Users expect spreadsheet-like fluidity from modern web applications. When scrolling stutters, users perceive the application as broken or slow. Furthermore, low-end devices running corporate dashboards will crash entirely when faced with massive DOM trees due to Out-Of-Memory (OOM) errors.

Standard pagination is often rejected by stakeholders who want infinite scroll or uninterrupted data scanning. The engineering challenge is maintaining the illusion of a massive dataset while keeping the active DOM footprint tiny and constant.

## Production Pattern

The correct approach is windowing, commonly known as virtualization. Instead of rendering all rows, we calculate the exact viewport height, determine how many rows can fit inside it plus a small overscan buffer, and render only those items.

As the user scrolls, we dynamically adjust the CSS transform offsets and swap out the underlying data indices for the visible DOM nodes. The browser only ever manages a few dozen nodes regardless of dataset size.

```tsx
import { useVirtualizer } from '@tanstack/react-virtual';
import { useRef } from 'react';

export function Grid({ data }) {
  const parentRef = useRef<HTMLDivElement>(null);
  const rowVirtualizer = useVirtualizer({
    count: data.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 35,
    overscan: 5,
  });

  return (
    <div ref={parentRef} style={{ height: '600px', overflow: 'auto' }}>
      <div style={{ height: `${rowVirtualizer.getTotalSize()}px`, position: 'relative' }}>
        {rowVirtualizer.getVirtualItems().map(virtualRow => {
          const row = data[virtualRow.index];
          return (
            <div
              key={virtualRow.key}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: `${virtualRow.size}px`,
                transform: `translateY(${virtualRow.start}px)`,
              }}
            >
              {row.name}
            </div>
          );
        })}
      </div>
    </div>
  );
}
```

## Edge Cases

Real-world grids rarely feature fixed-height rows. Dynamic content, text wrapping, and expandable rows break fixed-height estimations. To handle variable heights, use dynamic measurement callbacks instead of hardcoded row sizes, allowing the virtualizer to measure elements post-render and adjust offsets asynchronously.

Another common pitfall is fast scrolling. High-velocity scroll events can outpace React's render cycle, causing blank white flashes. Mitigate this by increasing the overscan buffer and applying CSS containment to isolate layout calculations.

## TL;DR

Never render arrays directly when dealing with large datasets. Use windowing libraries to recycle a tiny subset of DOM nodes, maintaining steady memory usage and 60 FPS scrolling performance regardless of row count.
