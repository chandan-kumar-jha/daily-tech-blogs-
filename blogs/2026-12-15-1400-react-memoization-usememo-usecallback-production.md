---
title: "React Memoization: When useMemo & useCallback Matter"
date: "2026-12-15"
tags: ["React", "Performance", "JavaScript", "Frontend"]
---

![React Memoization: When useMemo & useCallback Matter](./images/2026-12-15-1400-react-memoization-usememo-usecallback-production.png)

## The Problem

Every React re-render executes the entire component body from top to bottom. Primitive values are compared by value, but objects, arrays, and functions are compared by reference. Each render instantiates new references for functions and derived data. 

When these unstable references pass down to memoized child components wrapped in `React.memo`, the optimization breaks. The child sees a 'new' prop on every render and updates anyway, rendering the memoization useless.

## Why It Matters

Developers often wrap every function in `useCallback` and every object in `useMemo` out of habit. This is an anti-pattern. Memoization carries an upfront runtime cost: React must allocate memory for dependency arrays, execute hook logic, and perform shallow equality checks on every render cycle.

If the computation is cheap or the child component is unoptimized, the overhead of the hook outweighs the savings. Memoization matters in exactly two scenarios:
1. Passing callbacks or objects to deeply nested, heavily optimized child components wrapped in `React.memo`.
2. Caching genuinely expensive mathematical calculations or data transformations that block the main thread.

## Production Pattern

Here is how to correctly stabilize a callback to prevent cascading re-renders in a large list:

```jsx
import { useState, useCallback, memo } from 'react';

const Row = memo(({ id, onClick }) => {
  console.log('Row render:', id);
  return <div onClick={() => onClick(id)}>Item {id}</div>;
});

export function List({ items }) {
  const [selected, setSelected] = useState(null);
  
  const handleClick = useCallback((id) => {
    setSelected(id);
  }, []);

  return (
    <div>
      {items.map(item => (
        <Row key={item.id} id={item.id} onClick={handleClick} />
      ))}
    </div>
  );
}
```

## Edge Cases

Be mindful of stale closures. If your `useCallback` or `useMemo` references state or props without including them in the dependency array, your UI will read outdated values. Never suppress ESLint's `react-hooks/exhaustive-deps` rule. If you find yourself needing to omit dependencies, your component architecture likely needs refactoring.

Another edge case is inline object creation within dependency arrays. If you pass an object literal directly inside a dependency array, it breaks referential stability instantly, defeating the hook.

## TL;DR

Only use `useMemo` and `useCallback` when measuring a real performance bottleneck or preserving referential integrity for `React.memo` components. Measure first, optimize second.
