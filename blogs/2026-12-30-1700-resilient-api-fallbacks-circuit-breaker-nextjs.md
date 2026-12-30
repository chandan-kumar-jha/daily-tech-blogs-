---
title: "Next.js API Fallbacks with Circuit Breakers"
date: "2026-12-30"
tags: ["Next.js", "Resilience", "TypeScript"]
---

![Next.js API Fallbacks with Circuit Breakers](./images/2026-12-30-1700-resilient-api-fallbacks-circuit-breaker-nextjs.png)

## The Problem

Modern Next.js applications frequently aggregate data from multiple microservices and third-party APIs inside server-side routes. When a downstream dependency hangs or experiences an outage, a naive implementation leaves your API routes waiting on TCP timeouts. In a high-throughput system, this ties up Node.js event loop threads, exhausts connection pools, and cascades failures across your entire infrastructure.

## Why It Matters

Without an isolation mechanism, a single degraded dependency takes down your entire frontend orchestration layer. Traditional try-catch blocks fail to mitigate this because they still attempt outbound requests during an active outage, compounding latency and hammering the recovering upstream service with retries.

## Production Pattern

The industry standard for this failure mode is the Circuit Breaker pattern. It sits between your Next.js API handler and the external service, tracking failure rates. When errors exceed a threshold, the circuit trips open, immediately returning a fallback response without executing the remote call.

```typescript
import CircuitBreaker from 'opossum';

const fetchRemoteData = async () => {
  const res = await fetch('https://api.external.com/data');
  if (!res.ok) throw new Error('Upstream error');
  return res.json();
};

const breaker = new CircuitBreaker(fetchRemoteData, {
  timeout: 3000,
  errorThresholdPercentage: 50,
  resetTimeout: 10000
});

breaker.fallback(() => ({ cached: true, data: [] }));

export default async function handler(req, res) {
  try {
    const data = await breaker.fire();
    return res.status(200).json(data);
  } catch (error) {
    return res.status(503).json({ error: 'Service Unavailable' });
  }
}
```

## Edge Cases

Serverless environments like Vercel introduce state persistence challenges. Because execution contexts are ephemeral, in-memory circuit breakers reset frequently. For strict multi-instance deployments, back the circuit state with Redis using a sliding window counter.

## TL;DR

Stop letting downstream outages cascade into your Next.js application. Wrap external calls in stateful circuit breakers to fail fast, protect your event loop, and serve reliable fallback data.
