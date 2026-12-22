---
title: "Type-Safe Next.js Actions with Zod"
date: "2026-12-22"
tags: ["Next.js", "TypeScript", "Zod"]
---

![Type-Safe Next.js Actions with Zod](./images/2026-12-22-1400-type-safe-nextjs-actions-zod-discriminated-unions.png)

## The Problem

Next.js Server Actions execute server-side mutations directly from client components. While this colocation simplifies codebases, it introduces a dangerous blind spot at the network boundary. Input data arrives as unvalidated `FormData` or untyped JSON payloads. 

Naive implementations cast these inputs with `as` assertions or loose `any` types. This invites runtime crashes, silent database corruption, and mismatched types between client forms and server handlers. TypeScript cannot verify what arrives over HTTP.

## Why It Matters

Type safety must span the network gap. If a client form submits a stale payload structure, the server should reject it before touching the persistence layer. Furthermore, complex form workflows often feature multiple distinct mutations handled by a single entry point. Without strict guarantees, handling conditional payloads leads to sprawling `if/else` chains and fragile runtime checks.

## Production Pattern

Combine Zod discriminated unions with TypeScript inference to guarantee payload safety. Define a single union schema on the server that handles all variations of a form submission.

```typescript
import { z } from 'zod';

const UpdateSchema = z.discriminatedUnion('intent', [
  z.object({
    intent: z.literal('profile'),
    name: z.string().min(2),
  }),
  z.object({
    intent: z.literal('settings'),
    theme: z.enum(['light', 'dark']),
  }),
]);

export async function handleAction(prevState: any, formData: FormData) {
  const raw = Object.fromEntries(formData);
  const parsed = UpdateSchema.safeParse(raw);

  if (!parsed.success) {
    return { success: false, errors: parsed.error.flatten() };
  }

  switch (parsed.data.intent) {
    case 'profile':
      // parsed.data is strictly typed here
      break;
    case 'settings':
      // parsed.data is strictly typed here
      break;
  }
}
```

## Edge Cases

File uploads complicate standard `FormData` parsing. Standard Zod strings will fail on `File` instances. To fix this, validate structural metadata separately from binary streams. Additionally, always handle database transaction rollbacks inside the discriminated switch blocks to prevent partial states.

## TL;DR

Never trust client inputs in Server Actions. Use Zod discriminated unions to parse incoming payloads at the boundary, enforce exhaustive type checking, and maintain end-to-end type safety without runtime guesswork.
