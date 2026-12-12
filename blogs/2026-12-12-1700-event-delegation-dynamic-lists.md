---
title: "How Event Delegation Makes Dynamic Lists Blazing Fast"
date: "2026-12-12"
tags: ["JavaScript", "DOM", "Performance"]
---

![How Event Delegation Makes Dynamic Lists Blazing Fast](./images/2026-12-12-1700-event-delegation-dynamic-lists.png)

## The Problem

Attaching event listeners directly to individual list items in a dynamic UI is a silent performance killer. If your application renders a data grid or an infinite scroll feed with thousands of rows, binding a click handler to every single node destroys initialization times and spikes memory usage. Worse, when items are dynamically added or removed, you constantly have to bind and unbind listeners, leading to memory leaks and stray references.

## Why It Matters

DOM nodes are expensive. Event listeners attached to those nodes consume browser memory. If you map over 5,000 array elements and attach 5,000 discrete event listeners, the browser has to track 5,000 distinct handler references in memory. When a user scrolls and triggers a re-render, garbage collection struggles, frame rates drop, and UI jank becomes perceptible. Event bubbling solves this by shifting the responsibility of handling events from the children to a single common ancestor.

## Production Pattern

Instead of attaching listeners downward, listen upward. Allow events to bubble from the target element up to a container wrapper, then inspect the event target.

```javascript
const container = document.querySelector('#item-list');

container.addEventListener('click', (event) => {
  const targetItem = event.target.closest('.list-item');
  
  if (!targetItem || !container.contains(targetItem)) return;
  
  const itemId = targetItem.dataset.id;
  handleItemAction(itemId);
});
```

By leveraging `Element.closest()`, you ensure robust traversal even if the user clicks deep inside child elements like spans, icons, or badges.

## Edge Cases

Delegation comes with specific gotchas. First, not all events bubble. `focus`, `blur`, and `mouseenter`/`mouseleave` do not bubble natively, though modern alternatives like `focusin` and `focusout` can bypass this limitation. Second, complex nested layouts mean `event.target` might point to a deep child node rather than your interactive wrapper. Always rely on `.closest()` rather than strict equality checks.

## TL;DR

Stop binding listeners to individual list items. Attach a single listener to the parent container, use event bubbling, and filter targets with `.closest()` to keep memory usage flat and rendering fast.
