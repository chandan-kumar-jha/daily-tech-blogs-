---
title: "State Machines in React: Replacing Boolean Flags"
date: "2026-12-15"
tags: ["React", "XState", "State Machines", "Frontend Architecture"]
---

![State Machines in React: Replacing Boolean Flags](./images/2026-12-15-1001-state-machines-in-react-xstate.png)

## The Problem

Every frontend engineer has inherited a React component littered with independent boolean flags: `isLoading`, `isError`, `isSuccess`, `isSubmitting`, `isEditing`. When you have four boolean flags, your component mathematically supports 16 distinct states. Yet, in reality, only 3 or 4 of those states are valid business workflows.

```tsx
// The classic bug factory
const [loading, setLoading] = useState(false);
const [error, setError] = useState(false);
const [success, setSuccess] = useState(false);

// Somewhere in an async handler:
setLoading(false);
setError(true);
setSuccess(true); // Wait, how can we be in error and success simultaneously?
```

This anti-pattern leads to impossible UI states where a spinner renders alongside an error banner, or a submit button remains enabled while a request is in flight. As features scale, patching these boolean combinations with defensive `if/else` statements creates untestable spaghetti code.

## Why It Matters

UI bugs rarely stem from algorithmic failures; they stem from incorrect state sequencing. Users click buttons twice, network requests race, and tokens expire mid-flow. When state is implicit and distributed across multiple `useState` hooks, tracking down why a component rendered incorrectly requires mental tracing of dozens of re-renders.

Finite State Machines (FSMs) and Statecharts solve this by enforcing exclusivity. A component can only ever be in one state at any given time. Transitions are explicit, guarded, and deterministic. By formalizing your component's lifecycle into a state machine, illegal states become completely unrepresentable at compile time.

## Production Pattern

To fix this, we replace decentralized flags with a centralized state machine using XState. The machine explicitly defines all permitted states, events, and transitions.

```tsx
import { createMachine } from 'xstate';
import { useMachine } from '@xstate/react';

const fetchMachine = createMachine({
  id: 'fetch',
  initial: 'idle',
  states: {
    idle: {
      on: { FETCH: 'loading' }
    },
    loading: {
      on: {
        RESOLVE: 'success',
        REJECT: 'error'
      }
    },
    success: {
      on: { RESET: 'idle' }
    },
    error: {
      on: { RETRY: 'loading' }
    }
  }
});

export function UserProfile() {
  const [state, send] = useMachine(fetchMachine);

  return (
    <div>
      {state.matches('idle') && (
        <button onClick={() => send({ type: 'FETCH' })}>Load User</button>
      )}
      {state.matches('loading') && <Spinner />}
      {state.matches('error') && (
        <button onClick={() => send({ type: 'RETRY' })}>Retry</button>
      )}
      {state.matches('success') && <ProfileData />}
    </div>
  );
}
```

## Edge Cases

Transitioning to state machines introduces new architectural considerations. First, payload management: ensure events carry necessary data payloads instead of storing them in separate sprawling state hooks. Second, bundle size: XState adds weight, though modern versions offer modular imports to mitigate footprint concerns. Third, team buy-in: junior developers accustomed to `useState` will require onboarding regarding statechart nomenclature.

## TL;DR

Stop managing disjointed boolean flags that allow your UI to fall into impossible states. Use XState to model your component workflows as explicit finite state machines, ensuring predictable transitions and bulletproof user interfaces.
