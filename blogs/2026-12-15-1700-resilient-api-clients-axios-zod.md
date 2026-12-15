---
title: "Resilient API Clients with Axios & Zod"
date: "2026-12-15"
tags: ["TypeScript", "Axios", "Zod", "API Design"]
---

![Resilient API Clients with Axios & Zod](./images/2026-12-15-1700-resilient-api-clients-axios-zod.png)

## The Problem

TypeScript interfaces are compile-time lies. When backend services ship breaking schema changes, your frontend code quietly accepts invalid payloads disguised as generic types. You get a `User` object, pass it deep into your component tree, and the application crashes minutes later when `user.profile.email` evaluates to undefined. Relying solely on `axios.get<User>()` means you are trusting external network boundaries blindly.

## Why It Matters

Modern web apps fail unpredictably because runtime data rarely matches documentation. Nullable fields suddenly become required, strings turn into numbers, and missing properties bypass the TypeScript compiler entirely. Catching these discrepancies at the render phase produces terrible user experiences and cluttered error boundaries. The validation must happen the exact microsecond data enters your application layer.

## Production Pattern

Combine Axios response interceptors with Zod schemas to enforce strict data contracts globally or per-client instance. This eliminates repetitive validation boilerplate across your data fetching hooks.

```typescript
import axios from 'axios';
import { z } from 'zod';

const UserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  role: z.enum(['admin', 'user']),
});

const api = axios.create({
  baseURL: 'https://api.internal',
});

api.interceptors.response.use((response) => {
  const config = response.config;
  if (config.responseSchema) {
    response.data = config.responseSchema.parse(response.data);
  }
  return response;
});
```

## Edge Cases

Strict parsing using `.parse()` will immediately throw a `ZodError` on mismatch, which breaks your UI if unhandled. In production, consider using `.safeParse()` inside your interceptor to log validation failures to telemetry systems (like Datadog or Sentry) before deciding whether to throw a fallback error or return a degraded state. Performance overhead from Zod parsing is negligible for payloads under 1MB, but avoid deep recursive schemas on massive list endpoints.

## TL;DR

TypeScript types vanish at runtime. Use Zod inside Axios interceptors to validate external payloads at the boundary. Fail fast when contracts break, and keep corrupted data out of your application state.
