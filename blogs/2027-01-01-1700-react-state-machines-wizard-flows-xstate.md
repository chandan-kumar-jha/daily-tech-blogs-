---
title: "React State Machines: Bulletproof Wizard Flows"
date: "2027-01-01"
tags: ["React", "XState", "TypeScript", "Architecture"]
---

![React State Machines: Bulletproof Wizard Flows](./images/2027-01-01-1700-react-state-machines-wizard-flows-xstate.png)

## The Problem

Multi-step wizard flows are notorious for accumulating boolean flags. Developers drop in variables like `isSubmitting`, `isStepTwoValid`, `hasNetworkError`, and `isDirty`. As requirements grow from three steps to seven, the Cartesian product of these independent flags explodes. Your React component ends up in impossible states: submitting while throwing a validation error, or displaying step three while step one's data is missing. Testing requires mocking twenty different boolean combinations.

## Why It Matters

Implicit state management in UI components leads to silent failures and brittle user experiences. When state is distributed across multiple `useState` hooks, the transition logic becomes scattered across event handlers and `useEffect` blocks. Bugs manifest as race conditions during network requests, double submissions, and buttons that stay enabled when they should be locked. Scaling this approach means writing defensive UI checks everywhere, making the codebase harder to reason about and maintain.

## Production Pattern

XState enforces explicit transitions. A finite state machine defines all valid states and the exact events required to move between them. Here is how to structure a robust two-step wizard:

```typescript
import { createMachine } from 'xstate';

export const wizardMachine = createMachine({
  id: 'wizard',
  initial: 'stepOne',
  states: {
    stepOne: {
      on: { NEXT: 'stepTwo' }
    },
    stepTwo: {
      on: { 
        BACK: 'stepOne',
        SUBMIT: 'submitting'
      }
    },
    submitting: {
      on: {
        SUCCESS: 'success',
        ERROR: 'stepTwo'
      }
    },
    success: {
      type: 'final'
    }
  }
});
```

Consuming this in a React component replaces error-prone boolean toggles with deterministic state checks.

```tsx
export function Wizard() {
  const [state, send] = useMachine(wizardMachine);

  return (
    <div>
      {state.matches('stepOne') && <StepOne onNext={() => send('NEXT')} />}
      {state.matches('stepTwo') && (
        <StepTwo 
          onBack={() => send('BACK')} 
          onSubmit={(data) => send({ type: 'SUBMIT', data })} 
        />
      )}
      {state.matches('submitting') && <Spinner />}
      {state.matches('success') && <SuccessScreen />}
    </div>
  );
}
```

## Edge Cases

Real-world wizards need error recovery, persistent drafts, and dynamic branching. With XState, you handle network failures cleanly by transitioning back to the originating step while preserving form data in the machine's context. Guarded transitions prevent users from advancing if validation fails, keeping the state machine synchronized with backend expectations.

## TL;DR

Stop managing UI states with scattered boolean flags. Model your wizard flows as finite state machines to guarantee valid transitions, simplify testing, and eliminate impossible component states.
