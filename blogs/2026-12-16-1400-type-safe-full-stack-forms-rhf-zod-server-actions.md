---
title: "Type-Safe Forms with RHF, Zod, and Server Actions"
date: "2026-12-16"
tags: ["React", "Zod", "Server Actions", "TypeScript"]
---

![Type-Safe Forms with RHF, Zod, and Server Actions](./images/2026-12-16-1400-type-safe-full-stack-forms-rhf-zod-server-actions.png)

## The Problem

Full-stack form handling routinely fractures into duplicated efforts. We write a TypeScript interface for the React component, duplicate those validation rules inside a form library like React Hook Form, rewrite them in a validation library like Zod for API routes, and finally trust untyped FormData at the database boundary. 

When a backend schema changes—such as renaming `postalCode` to `zipCode`—the frontend fails silently at runtime. The compiler stays green, tests pass, but users hit 500 errors in production because the payload shape drifted from the database model.

## Why It Matters

Runtime errors on form submission represent a complete breakdown of modern architectural guarantees. As web applications scale, maintaining manual parity between frontend state management, client validation schemas, and server-side parsing logic drains engineering velocity and introduces security vulnerabilities.

Type safety must extend from the input DOM node all the way to the persistence layer. By unifying our domain models through single-source-of-truth validation schemas, we eliminate entire classes of integration bugs and drastically reduce boilerplate code.

## Production Pattern

The most resilient approach combines React Hook Form for uncontrolled field performance, Zod for schema definitions, and Next.js Server Actions for secure backend execution. Here is how to construct a unified pipeline:

```typescript
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

export const userSchema = z.object({
  email: z.string().email(),
  age: z.coerce.number().min(18),
});

export type UserFormData = z.infer<typeof userSchema>;

export async function createUserAction(data: UserFormData) {
  const parsed = userSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, errors: parsed.error.flatten() };
  }
  // Database persistence goes here
  return { success: true };
}
```

On the client, pass the Zod resolver directly to React Hook Form to guarantee that values leaving the UI match the exact shape expected by the server action.

## Edge Cases

Real-world forms require handling non-primitive inputs like file uploads and dates. Standard JSON transport breaks down with `File` objects. 

When passing FormData to server actions alongside Zod, use `z.instanceof(File)` for attachments and `z.coerce.date()` for date inputs. Never trust client-side validation alone; always re-verify the payload inside the server action using `schema.parse()` to prevent malformed requests from bypassing the UI entirely.

## TL;DR

- Define your Zod schema first as the single source of truth.
- Use `z.infer` to derive TypeScript types for React Hook Form.
- Validate again inside Server Actions because clients can be bypassed.
- Eliminate manual type casting and runtime boundary mismatches.
