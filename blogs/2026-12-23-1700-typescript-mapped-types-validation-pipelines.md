---
title: "Type-Safe Validation Pipelines with TS Mapped Types"
date: "2026-12-23"
tags: ["TypeScript", "Full-Stack", "Decorators", "Architecture"]
---

![Type-Safe Validation Pipelines with TS Mapped Types](./images/2026-12-23-1700-typescript-mapped-types-validation-pipelines.png)

## The Problem

Full-stack applications routinely suffer from type drift between API request payloads, database schemas, and domain models. Engineers often write duplicate validation logic using imperative checks or unmaintainable switch statements. This manual approach leads to runtime errors when the client payload structure diverges from backend expectations, undermining the safety guarantees that TypeScript is supposed to provide.

## Why It Matters

When validation is decoupled from type definitions, every schema update requires manual synchronization across multiple layers. If a database column becomes mandatory, you must remember to update the validation function, the TypeScript interface, and the frontend form schema. Missing a single spot introduces silent failures or unhandled server exceptions. By leveraging TypeScript's advanced type system alongside class decorators, we can bind validation rules directly to our structural definitions, ensuring compile-time safety and runtime integrity.

## Production Pattern

The key is combining mapped types with Reflect metadata to build a declarative validation pipeline. Here is how we enforce strict DTO contracts:

```typescript
import 'reflect-metadata';

type ValidationRules<T> = {
  [K in keyof T]: (val: T[K]) => boolean;
};

function Validate<T>(rules: ValidationRules<T>) {
  return function (target: any, propertyKey: string) {
    Reflect.defineMetadata('validation', rules, target, propertyKey);
  };
}

class CreateUserDTO {
  @Validate({ isEmail: (v: string) => v.includes('@') })
  email!: string;
}
```

This pattern guarantees that our structural shape and validation logic evolve together. If a property is renamed or removed, the type system flags the mismatch instantly.

## Edge Cases

Real-world applications demand handling for nested objects, optional fields, and asynchronous validation checks like unique database constraints. When implementing mapped types over nested DTOs, ensure your recursive type mapper handles optional properties using `Partial<T>` and maps undefined checks correctly. Additionally, cache your reflection metadata during bootstrap to prevent runtime performance degradation in high-throughput API gateways.

## TL;DR

Stop writing manual validation functions. Use TypeScript mapped types and decorators to derive validation rules directly from your DTO structures, eliminating runtime drift.
