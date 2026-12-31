---
title: "Type-Safe GraphQL Subscriptions with Yoga and URQL"
date: "2026-12-31"
tags: ["GraphQL", "TypeScript", "URQL", "Yoga"]
---

![Type-Safe GraphQL Subscriptions with Yoga and URQL](./images/2026-12-31-1000-type-safe-graphql-subscriptions-yoga-urql.png)

## The Problem

Implementing real-time features in TypeScript often feels like navigating a minefield of `any` types and unvalidated WebSocket payloads. Standard GraphQL subscription setups frequently drop the ball when crossing the boundary between the server and the browser. Developers end up manually casting subscription payloads, bypassing the TypeScript compiler entirely. When a backend engineer renames a field, the frontend compiles cleanly, only to crash at runtime when the WebSocket delivers a payload that doesn't match component expectations.

## Why It Matters

Production systems fail silently when type contracts dissolve at the network boundary. WebSockets are inherently stateful, asynchronous, and prone to silent serialization errors. If your subscription pipeline lacks end-to-end type safety, you lose the primary benefit of using TypeScript with GraphQL. Generating types from your GraphQL schema via tools like `@graphql-codegen` bridges this gap, but only if your client and server libraries are configured to respect those generated signatures without friction.

## Production Pattern

To achieve true end-to-end type safety, pair **GraphQL Yoga** on the server with **URQL** on the client. Yoga provides a standards-compliant, fetch-idiomatic execution engine over WebSockets or Server-Sent Events (SSE). URQL offers a modular architecture with first-class subscription support through its `subscriptionExchange`.

```typescript
import { createServer } from 'node:http';
import { createYoga } from 'graphql-yoga';
import { useServer } from 'graphql-ws/lib/use-ws';
import { WebSocketServer } from 'ws';

const yoga = createYoga({ schema });
const server = createServer(yoga);

const wsServer = new WebSocketServer({
  server,
  path: yoga.graphqlEndpoint,
});

useServer({ execute, subscribe, schema }, wsServer);
server.listen(4000);
```

On the client side, configure URQL with the `graphql-ws` exchange to handle the persistent connection:

```typescript
import { createClient, subscriptionExchange } from 'urql';
import { createClient as createWSClient } from 'graphql-ws';

const wsClient = createWSClient({
  url: 'ws://localhost:4000/graphql',
});

export const client = createClient({
  url: 'http://localhost:4000/graphql',
  exchanges: [
    ...defaultExchanges,
    subscriptionExchange({
      forwardSubscription: (operation) => ({
        subscribe: (sink) => ({ 
          unsubscribe: wsClient.subscribe(operation, sink) 
        }),
      }),
    }),
  ],
});
```

## Edge Cases

Production WebSockets fail constantly due to proxy timeouts, mobile network switches, and server deployments. You must handle reconnection logic explicitly. Configure your `graphql-ws` client with `keepAlive` intervals and exponential backoff strategies to prevent connection storms on server restarts. Furthermore, ensure your GraphQL execution context correctly authenticates the initial WebSocket handshake via connectionParams, rather than relying on standard HTTP headers which are absent during the WS upgrade lifecycle.

## TL;DR

Combine GraphQL Yoga and URQL with generated TypeScript operations to guarantee payload safety over WebSockets. Handle reconnections explicitly via `graphql-ws` configuration to build resilient real-time features.
