---
title: "Building a Custom GraphQL Client: Deduplication & Normalization"
date: "2026-12-20"
tags: ["GraphQL", "TypeScript", "Performance"]
---

![Building a Custom GraphQL Client: Deduplication & Normalization](./images/2026-12-20-1400-custom-graphql-client-dedup-cache.png)

## The Problem

Standard GraphQL implementations like Apollo or Urql are massive. When building lightweight micro-frontends or targeting strict performance budgets, importing a heavy state management and caching layer introduces unnecessary bloat. Furthermore, naive GraphQL fetchers suffer from two critical flaws: redundant network requests for identical in-flight queries, and fragment-based cache inconsistency where updates to a user entity in one view do not propagate to lists containing that same user.

## Why It Matters

Without request deduplication, mounting three components that concurrently request the same resource fires three identical HTTP POST payloads to your API gateway. This saturates the network and triggers unnecessary database load. Without a normalized cache, your frontend maintains disjointed copies of the same entity. If a mutation updates a user's name, unnormalized caches require manual refetching across multiple query roots, leading to UI flickering and stale data bugs.

## Production Pattern

To solve this, we construct a custom client that handles in-flight request deduplication via a Map of Promises, and a flat normalized cache utilizing entity keys derived from `__typename` and `id`.

```typescript
type CacheStore = Map<string, Record<string, any>>;

export class MinimalGQLClient {
  private cache: CacheStore = new Map();
  private inFlight = new Map<string, Promise<any>>();
  private endpoint: string;

  constructor(endpoint: string) {
    this.endpoint = endpoint;
  }

  public async request<T>(query: string, variables?: Record<string, any>): Promise<T> {
    const cacheKey = JSON.stringify({ query, variables });
    
    if (this.inFlight.has(cacheKey)) {
      return this.inFlight.get(cacheKey)!;
    }

    const promise = fetch(this.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, variables }),
    })
      .then(res => res.json())
      .then(json => {
        this.normalizeAndStore(json.data);
        this.inFlight.delete(cacheKey);
        return json.data as T;
      })
      .catch(err => {
        this.inFlight.delete(cacheKey);
        throw err;
      });

    this.inFlight.set(cacheKey, promise);
    return promise;
  }

  private normalizeAndStore(data: any) {
    // Recursively extract entities with id + __typename and store flat
  }
}
```

## Edge Cases

When writing a normalized cache from scratch, garbage collection and circular references present significant hurdles. If an entity is removed from a list, should it be evicted from the store? Reference counting is necessary to prevent memory leaks in long-lived single-page applications. Additionally, handling scalar arrays versus entity references during normalization requires strict introspection of the GraphQL selection set or heuristic checks on object shapes.

## TL;DR

A custom GraphQL client tracking in-flight requests with Promises eliminates redundant network chatter. Storing entities in a flat normalized table by `__typename:id` ensures atomic updates across all active views without massive third-party library overhead.
