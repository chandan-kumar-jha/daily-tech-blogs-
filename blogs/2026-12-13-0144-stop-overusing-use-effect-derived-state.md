---
title: "Stop Overusing useEffect: Derived State Patterns"
date: "2026-12-13"
tags: ["React", "Performance", "Architecture"]
---

![Stop Overusing useEffect: Derived State Patterns](./images/2026-12-13-0144-stop-overusing-use-effect-derived-state.png)

## The Problem

Every React codebase eventually accumulates components cluttered with `useEffect` hooks whose sole purpose is to synchronize one piece of state with another. Developers reach for `useEffect` whenever props or existing state change, believing they need a lifecycle hook to trigger updates. 

Consider a user profile component that receives a `user` prop and maintains a local `fullName` state initialized via `useEffect`. When the `user` prop updates, an effect fires to update `fullName`. This pattern introduces unnecessary complexity and performance penalties.

## Why It Matters

Synchronizing state via effects creates a cascade of problems. First, it forces an extra render pass. Component mounts, initial state renders, effect runs, state updates, component re-renders. Your users pay a performance tax for state that could be computed synchronously.

Second, it violates the single source of truth principle. If data can be calculated from existing props or state, storing it in separate state variables invites synchronization bugs. When props change, state variables can fall out of sync, leading to stale UI states that are notoriously difficult to debug.

## Production Pattern

Instead of syncing state in an effect, derive the values directly during the render phase. JavaScript engines easily handle basic array lengths, filtering, and mapping during render without breaking a sweat.

```jsx
function ProductList({ items, filter }) {
  const [search, setSearch] = useState('');
  
  // Derived during render - zero effects needed
  const filteredItems = useMemo(() => {
    return items.filter(item => 
      item.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [items, search]);

  return (
    <div>
      <input value={search} onChange={e => setSearch(e.target.value)} />
      <span>Total: {filteredItems.length}</span>
    </div>
  );
}
```

If the calculation is genuinely expensive (e.g., heavy data transformation on thousands of items), wrap the computation in `useMemo`. Do not use `useEffect` for data transformation.

## Edge Cases

When should you actually use `useEffect`? Reserve effects strictly for synchronizing with external systems—things outside of React's control. Examples include imperative DOM manipulation, setting up subscriptions to WebSockets, manual data fetching (though frameworks handle this better), or integrating with third-party canvas libraries.

If your effect only updates local state based on props or other state, it is almost certainly a code smell.

## TL;DR

Stop syncing state with `useEffect`. If a value can be computed from props or state, calculate it directly during render or use `useMemo` for expensive operations. Eliminate extra render passes and keep your components predictable.
