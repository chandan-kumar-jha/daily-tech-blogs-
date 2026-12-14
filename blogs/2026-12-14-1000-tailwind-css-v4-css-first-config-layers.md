---
title: "Tailwind CSS v4: CSS-First Config & Layers"
date: "2026-12-14"
tags: ["Tailwind v4", "CSS", "Performance"]
---

![Tailwind CSS v4: CSS-First Config & Layers](./images/2026-12-14-1000-tailwind-css-v4-css-first-config-layers.png)

## The Problem

For years, Tailwind configuration lived entirely inside JavaScript files like `tailwind.config.js`. This forced a jarring context switch between your stylesheets and your build tooling. Furthermore, integrating Tailwind with external CSS libraries or legacy stylesheets frequently triggered agonizing specificity wars. Because Tailwind injected styles without native cascade layer awareness, overriding utility classes required resorting to heavy-handed selectors, CSS `!important` hacks, or complex plugin wrappers.

## Why It Matters

Tailwind CSS v4 completely drops the JavaScript configuration file in favor of a CSS-first approach built on top of native CSS cascade layers (`@layer`) and modern `@theme` directives. This shift aligns the framework with native browser standards. Performance also takes a massive leap forward; the internal compiler has been rewritten in Rust, delivering build speeds up to 10x faster than v3. By anchoring configuration directly inside your primary CSS entry point, you eliminate toolchain friction and gain precise control over rule ordering.

## Production Pattern

To migrate your styling architecture to version 4, replace your legacy `@tailwind` directives with the single unified import and declare your custom design tokens natively using CSS variables.

```css
@import "tailwindcss";

@layer theme {
  :root {
    --font-display: "Inter", sans-serif;
  }
}

@theme {
  --color-primary-500: #0284c7;
  --spacing-container: 1280px;
}

@utility text-balance {
  text-wrap: balance;
}
```

This pattern guarantees that your design tokens compile into standard CSS custom properties, making them accessible outside of utility classes if necessary. The new `@utility` directive lets you register custom utility classes seamlessly without writing standalone CSS boilerplate.

## Edge Cases

While the upgrade path is streamlined, watch out for third-party plugins that still depend on the legacy JavaScript configuration runtime. If your codebase relies heavily on custom JS-based plugins that mutate the theme object dynamically at runtime, you will need to refactor them into native CSS variables or wait for plugin authors to ship v4-compatible packages. Additionally, verify that your PostCSS pipeline is configured correctly, as v4 functions independently as a standalone high-performance CLI tool or a native Vite plugin.

## TL;DR

Tailwind v4 removes the JavaScript config file, replacing it with CSS-first configuration using `@theme` and native cascade layers for deterministic specificity.
