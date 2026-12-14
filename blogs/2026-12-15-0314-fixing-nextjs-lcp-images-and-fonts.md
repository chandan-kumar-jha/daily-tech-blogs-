---
title: "Fixing Next.js LCP: Images and Fonts"
date: "2026-12-15"
tags: ["Next.js", "Performance", "Web Vitals"]
---

![Fixing Next.js LCP: Images and Fonts](./images/2026-12-15-0314-fixing-nextjs-lcp-images-and-fonts.png)

## The Problem

Largest Contentful Paint (LCP) often fails in Next.js applications due to unoptimized hero images and render-blocking custom fonts. When a critical image sits below the fold of the asset tree or lacks explicit sizing, the browser delays fetching it until layout computation finishes. Simultaneously, third-party web fonts trigger invisible text flashes (FOIT) or unstyled text flashes (FOUT), stalling the final visual render.

## Why It Matters

Core Web Vitals directly impact user retention and search engine rankings. An LCP metric exceeding 2.5 seconds signals a sluggish experience, causing bounce rates to spike. In modern web apps, the hero element—whether a banner image or a primary heading—almost always dictates the LCP timestamp. If your build pipeline treats hero assets as regular images and imports fonts via external stylesheets, you are fighting the browser's native preload scanner.

## Production Pattern

To achieve sub-second LCP, you must leverage Next.js primitives correctly. Use the built-in `next/image` component with the `priority` prop for above-the-fold assets, and `next/font` for zero-layout-shift typography.

```tsx
import Image from 'next/image';
import { Inter } from 'next/font/google';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
});

export default function Hero() {
  return (
    <section className={inter.className}>
      <Image
        src="/hero.png"
        alt="Hero"
        priority
        sizes="100vw"
      />
    </section>
  );
}
```

## Edge Cases

Dynamic hero images whose paths are unknown at build time present a unique challenge. Avoid passing unoptimized remote URLs without setting up proper domains in `next.config.js`, as this breaks automatic sizing and modern format conversion (AVIF/WebP). For fonts, ensure you subset character sets to only what your application requires. Loading unused font weights balloons file sizes and delays text rendering.

## TL;DR

Always add the `priority` prop to your LCP image to force early resource discovery. Use `next/font` to eliminate layout shift and remove external network roundtrips for typography.
