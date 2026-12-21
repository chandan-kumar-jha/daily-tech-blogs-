---
title: "Resilient Optimistic UI in React with TanStack Query"
date: "2026-12-21"
tags: ["React", "TanStack Query", "State Management", "Frontend Engineering"]
---

![Resilient Optimistic UI in React with TanStack Query](./images/2026-12-21-1700-resilient-optimistic-ui-react-tanstack-query.png)

## The Problem

Optimistic UI updates are non-negotiable for modern web applications aiming for sub-100ms perceived latency. When a user clicks "Like" or "Delete", waiting for a round-trip network request feels sluggish. We want the interface to respond instantly.

However, naive implementations of optimistic updates in React often bypass cache integrity. If you mutate the local TanStack Query cache directly without capturing a rollback snapshot, any network failure leaves your UI out of sync with the server. Users end up seeing ghost states, duplicated mutations, or corrupted lists that require a hard page refresh to fix.

## Why It Matters

State synchronization is hard. When a mutation fails in production, your application enters an indeterminate state. If your optimistic update assumes success and fails to revert the cache on error, the UI lies to the user. 

In high-frequency data environments—like dashboards, collaborative tools, or financial tickers—silent cache corruption degrades user trust immediately. A robust pattern must handle request cancellation, previous state capture, precise error rollback, and automatic background refetching to guarantee eventual consistency.

## Production Pattern

To build a bulletproof optimistic update loop with TanStack Query, we leverage the lifecycle hooks provided by `useMutation`: `onMutate`, `onError`, and `onSettled`.

```typescript
const queryClient = useQueryClient();

const { mutate } = useMutation({
  mutationFn: updateTodoItem,
  onMutate: async (newTodo) => {
    // 1. Cancel outgoing refetches to avoid overwriting optimistic state
    await queryClient.cancelQueries({ queryKey: ['todos'] });

    // 2. Snapshot the previous value for rollback
    const previousTodos = queryClient.getQueryData(['todos']);

    // 3. Optimistically update to the new value
    queryClient.setQueryData(['todos'], (old) => 
      old ? [...old, newTodo] : [newTodo]
    );

    // 4. Return context object with the snapshotted value
    return { previousTodos };
  },
  onError: (err, newTodo, context) => {
    // Rollback to the exact snapshot if the mutation fails
    if (context?.previousTodos) {
      queryClient.setQueryData(['todos'], context.previousTodos);
    }
  },
  onSettled: () => {
    // Always refetch after error or success to sync with server state
    queryClient.invalidateQueries({ queryKey: ['todos'] });
  },
});
```

## Edge Cases

Even with `onMutate` and `onError` properly configured, edge cases can bite you.

1. Concurrent Mutations: If a user triggers multiple mutations rapidly on the same resource, overlapping responses can cause race conditions. Always cancel active queries using `queryClient.cancelQueries` before taking a snapshot.
2. Pagination and Infinite Queries: Updating a flat array cache is straightforward, but updating infinite scroll paginated lists requires iterating over query pages to patch the exact item in the correct page chunk.
3. Server-Generated IDs: Optimistic items often use temporary client-side IDs (like UUIDs). When the server responds with the real database ID, your cache needs an explicit reconciliation step to swap the temporary ID with the permanent one without triggering a visual flicker.

## TL;DR

Never update your TanStack Query cache optimistically without a rollback plan. Always cancel queries, snapshot the prior state in `onMutate`, restore it in `onError`, and invalidate the query key in `onSettled` to guarantee UI resilience.
