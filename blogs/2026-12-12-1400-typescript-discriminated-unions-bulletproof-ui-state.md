---
title: "TypeScript Discriminated Unions for Bulletproof UI State"
date: "2026-12-12"
tags: ["TypeScript", "React", "Frontend Architecture"]
---

![TypeScript Discriminated Unions for Bulletproof UI State](./images/2026-12-12-1400-typescript-discriminated-unions-bulletproof-ui-state.png)

## The Problem

Frontend codebases are plagued by impossible states. We often represent asynchronous UI lifecycles using collections of optional properties on a single monolithic object. A component state might have `isLoading`, `data`, and `error` all sitting side-by-side. 

This structural design permits states that should never exist in reality. For instance, what does it mean when `isLoading` is true, but `data` is populated and `error` is a string? TypeScript will happily compile this code, forcing developers to write defensive runtime checks, optional chaining everywhere, and mental gymnastics to understand what the UI is actually doing.

## Why It Matters

When state is loosely modeled, bugs multiply at the edges of your application. Junior and senior engineers alike resort to null-checks and boolean flags to infer context. If your types do not mirror your business logic invariants, your UI components become fragile. 

When an API fails, you want to guarantee that stale data is inaccessible. When loading, you want to ensure data and error references are wiped clean. Relying on convention rather than the type system leads to subtle regressions, unhandled edge cases, and messy component trees where rendering depends on messy boolean algebra.

## Production Pattern

Discriminated unions solve this cleanly by coupling a literal type tag (the discriminant) with the specific data payloads relevant to that state. Here is how you model a robust asynchronous fetch state:

```typescript
type AsyncState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: Error };
```

In your React component, narrowing this state via a simple switch or if-statement unlocks precise type safety. Accessing `state.data` without narrowing first triggers a compilation error.

```tsx
function UserProfile({ state }: { state: AsyncState<User> }) {
  switch (state.status) {
    case 'idle':
      return null;
    case 'loading':
      return <Spinner />;
    case 'error':
      return <ErrorBanner message={state.error.message} />;
    case 'success':
      return <Avatar user={state.data} />;
  }
}
```

## Edge Cases

While powerful, discriminated unions require discipline. Ensure you handle exhaustive checking by leveraging the `never` type. If you add a new status like `'refetching'` to your union, you want the compiler to flag every switch statement that fails to handle it.

```typescript
function assertExhaustive(x: never): never {
  throw new Error(`Unhandled state: ${JSON.stringify(x)}`);
}
```

Place this in the default branch of your switch statement. If the union expands, TypeScript will immediately point out every component that needs updating.

## TL;DR

Stop using optional flags for mutually exclusive UI states. Model your states explicitly as discriminated unions using a literal `status` property. Let the TypeScript compiler enforce your business logic, eliminate impossible states, and make your components safer by default.
