---
title: "React Concurrent Mode: useTransition vs useDeferredValue"
date: "2026-12-16"
tags: ["React", "Performance", "Concurrency"]
---

![React Concurrent Mode: useTransition vs useDeferredValue](./images/2026-12-16-1700-demystifying-react-concurrent-mode.png)

## The Problem

Every frontend engineer eventually builds a search input that filters a massive list of DOM nodes on every keystroke. When a user types quickly, the JavaScript engine chokes. Keystrokes drop, animations stutter, and the browser main thread locks up trying to reconcile thousands of list items simultaneously. 

The bottleneck is synchronous rendering. By default, React treats every state update with equal priority. When state updates, React flushes the render tree in a single, uninterruptible pass. If your list filter takes 150ms to compute, your UI freezes for 150ms on every single keystroke. Users perceive this as a sluggish, broken interface.

## Why It Matters

Main thread blocking destroys perceived performance. In web applications, users expect immediate visual feedback. If a typing interaction lags by even 100 milliseconds, the interface feels unresponsive. 

Historically, engineers solved this with debouncing or throttling via `lodash.debounce` or `setTimeout`. While these techniques limit execution frequency, they introduce artificial delays. If you debounce a search input by 300ms, the user waits 300ms just to see the first character register. Debouncing hides the problem behind a timer rather than fixing the core scheduling issue. React's Concurrent Mode fundamentally changes this by letting React interrupt low-priority renders to handle high-priority input events immediately.

## Production Pattern

To prevent UI freezes without artificial input delays, use `useTransition` or `useDeferredValue`. 

`useTransition` marks state updates as non-blocking transitions. This tells React that updating the input value is urgent, but rendering the filtered list can wait if a more important event comes in.

```jsx
import { useState, useTransition } from 'react';

function SearchDashboard() {
  const [input, setInput] = useState('');
  const [query, setQuery] = useState('');
  const [isPending, startTransition] = useTransition();

  function handleChange(e) {
    setInput(e.target.value); // Urgent
    startTransition(() => {
      setQuery(e.target.value); // Deferred
    });
  }

  return (
    <div>
      <input value={input} onChange={handleChange} />
      {isPending && <Spinner />}
      <ExpensiveList query={query} />
    </div>
  );
}
```

Alternatively, `useDeferredValue` lets you defer a value derived from state, mirroring the hook pattern when you cannot wrap the state setter directly.

## Edge Cases

Concurrent APIs are powerful, but they are not silver bullets. 

First, stale closures and derived state can cause synchronization bugs if your deferred component fetches data based on the outdated value. Ensure your fallback UI (like `isPending`) handles intermediate states gracefully.

Second, wrapping every single state update in `useTransition` adds scheduling overhead. Only apply deferred rendering to heavy subtrees—such as data grids, complex charts, or large lists containing thousands of nodes. If a render takes less than 16ms, concurrent features add unnecessary complexity.

Finally, remember that transitions only defer React renders. If your expensive calculation happens inside a `useEffect` or directly in a reducer without yielding, the main thread will still block.

## TL;DR

- Synchronous state updates freeze the main thread during heavy list filtering.
- Debouncing adds artificial latency to user inputs.
- `useTransition` and `useDeferredValue` enable non-blocking concurrent rendering.
- Keep high-priority inputs responsive while heavy UI updates run in the background.
