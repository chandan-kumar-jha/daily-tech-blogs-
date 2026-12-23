---
title: "Accessible React Comboboxes via ARIA APG"
date: "2026-12-23"
tags: ["React", "Accessibility", "ARIA", "TypeScript"]
---

![Accessible React Comboboxes via ARIA APG](./images/2026-12-23-1401-accessible-react-comboboxes-aria-apg.png)

## The Problem

Building a custom combobox in React often starts with an innocent `<input>` paired with a absolute-positioned `<ul>`. Weeks later, QA files critical bugs: screen readers skip the dropdown options, keyboard users cannot navigate items with arrow keys, and focus management breaks entirely when pressing Escape.

Native HTML `<select>` elements lack design system flexibility, forcing developers to build custom components. However, treating a combobox as a simple click handler ignores the complex interaction contract defined by the W3C Authoring Practices Guide (APG).

## Why It Matters

A combobox is a composite widget. It merges a single-line textbox with a popup (like a listbox or grid). When implemented poorly, it actively excludes users relying on assistive technologies. 

Screen reader users depend on explicit state announcements (`aria-expanded`), relationship bindings (`aria-controls`), and active descendant tracking (`aria-activedescendant`). Without these attributes, assistive tech perceives a disconnected input and a silent list, creating an unusable interface for millions.

## Production Pattern

To build a compliant combobox, you must map keyboard events precisely to state transitions while maintaining correct DOM attributes.

```tsx
import { useState, useRef } from 'react';

export function Combobox({ items }) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  return (
    <div className="relative">
      <input
        role="combobox"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-controls="listbox-id"
        aria-activedescendant={activeIndex >= 0 ? `opt-${activeIndex}` : undefined}
      />
      <ul id="listbox-id" role="listbox">
        {items.map((item, index) => (
          <li
            id={`opt-${index}`}
            role="option"
            aria-selected={index === activeIndex}
          >
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
```

## Edge Cases

Real-world accessibility requires handling subtle interaction states that standard tutorials miss:

1. **Focus Trapping**: Pressing Escape must close the listbox and return focus to the input without blurring the container entirely.
2. **Type-ahead vs. Arrow Navigation**: Down Arrow should open the listbox and move focus into the options. Typing should filter the list while keeping `aria-expanded` synchronized.
3. **Async Data Loading**: When fetching options asynchronously, update `aria-busy="true"` on the listbox so screen readers announce the loading state rather than empty results.

## TL;DR

Stop building custom dropdowns with random `div` elements. Follow the ARIA APG combobox pattern: wire up `aria-expanded`, manage `aria-activedescendant`, and guarantee full keyboard navigation for arrow keys and escape.
