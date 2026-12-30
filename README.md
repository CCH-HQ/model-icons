# @cch-hq/model-icons

> Multi-variant AI model, provider, sub-brand, and coding-agent icon library generated deterministically from [`CCH-HQ/model-registry`](https://github.com/CCH-HQ/model-registry).

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

[简体中文](./README.zh-CN.md)

<p align="center">
  <img src="https://raw.githubusercontent.com/CCH-HQ/model-icons/main/assets/hero-orbit.gif" alt="@cch-hq/model-icons Orbit Showcase" width="720" />
</p>
<p align="center">
  <sub>Interactive <code>&lt;motion-orbit-cards&gt;</code> &amp; <code>@cch-hq/model-icons</code> Web Component showcase: <a href="./demo/index.html"><code>demo/index.html</code></a> (drag, click to reveal, or use ←/→ keys).</sub>
</p>

## Features

- **282+ curated icons × 4 sanitized SVG variants** (`color`, `mono`, `square-bg`, `circle-bg`) — 1,128 SVGs total, sanitized with strict XML allowlisting and globally unique asset-prefixed DOM IDs (zero `<defs>` / `<linearGradient>` collisions when rendering many icons inline).
- **Registry-backed model-to-vendor & sub-brand matching (`@cch-hq/model-icons/core`)** — zero-React pure TypeScript engine indexing 2,500+ models and 2,300+ provider bindings from `CCH-HQ/model-registry`, stripping cloud/router wrappers (Bedrock, Vertex, OpenRouter, Fireworks, Together, SiliconFlow, Cloudflare Workers AI, Azure, etc.).
- **Automatic WCAG 2.1 light/dark contrast switching** — precomputed luminance contrast ratios against `#FFFFFF` and `#09090B`. Icons with `< 3.0:1` contrast (or `currentColor` SVGs rendered in `<img>` mode on dark surfaces) automatically switch to `square-bg` or `circle-bg` with zero SSR/SSG flash (supports both `prefers-color-scheme: dark` and `.dark` / `[data-theme="dark"]`).
- **Ergonomic React & named compound components** — `<ModelIcon>`, `<VendorIcon>`, `<ModelAvatar>`, `<MonogramIcon>`, plus `@lobehub/icons`-style named compound components (`<OpenAI />`, `<OpenAI.Color />`, `<OpenAI.Mono />`, `<OpenAI.SquareBg />`, `<OpenAI.CircleBg />`) and per-icon surgical tree-shaking (`@cch-hq/model-icons/icons/openai`).
- **Compliance & attribution helpers** — `checkIconCompliance()` and `collectIconAttributions()` with verified MIT/permissive provenance.

## Installation

```bash
npm install @cch-hq/model-icons
# or
bun add @cch-hq/model-icons
# or
pnpm add @cch-hq/model-icons
```

For zero-flash SSR/SSG dual-mode auto-contrast styling, import the tiny stylesheet once in your app entry:

```ts
import "@cch-hq/model-icons/styles.css";
```

## Quick Start

### 1. Universal `<ModelIcon>` with Automatic WCAG Contrast Adaptation

```tsx
import { ModelIcon, VendorIcon, ModelAvatar } from "@cch-hq/model-icons";

export function ModelRow() {
  return (
    <div className="flex items-center gap-2">
      {/* Resolves sub-brand icon (`claude`) with zero-flash auto light/dark contrast */}
      <ModelIcon model="us.anthropic.claude-sonnet-4-5-20250929-v1:0" size={24} />

      {/* Low-contrast icons (e.g., Qwen/Hume on dark, OpenRouter/NVIDIA on light)
          automatically switch to `square-bg` or `circle-bg` */}
      <ModelIcon model="openrouter/qwen/qwen3-235b-a22b" size={24} lowContrastFallback="circle-bg" />

      {/* Force parent org icon instead of sub-brand */}
      <ModelIcon model="gemini-2.5-pro" preferSubbrand={false} size={24} />

      {/* Static `<img>` mode (zero inline SVG bundle overhead) */}
      <ModelIcon model="openai/gpt-5.4" baseUrl="/static/model-icons" size={24} />

      {/* Vendor lookup & avatar badge */}
      <VendorIcon vendor="amazon-bedrock" size={24} />
      <ModelAvatar model="deepseek-r1" shape="circle" size={32} />
    </div>
  );
}
```

### 2. Named Compound Components & Surgical Tree-Shaking

```tsx
import { OpenAI, Claude, Gemini, DeepSeek } from "@cch-hq/model-icons";
// Or import a single icon (~1.5 KB) without bundling the full catalog:
import { Qwen } from "@cch-hq/model-icons/icons/qwen";

export function BrandShowcase() {
  return (
    <>
      <OpenAI size={24} />
      <OpenAI.Mono size={24} />
      <Claude.SquareBg size={32} />
      <Gemini.CircleBg size={32} />
      <DeepSeek.Color size={24} />
      <Qwen size={24} />
    </>
  );
}
```

### 3. Zero-React Core Matching, Contrast & Compliance Engine

```ts
import {
  matchVendorByModel,
  matchIconByModel,
  matchIconByVendor,
  resolveAdaptiveVariant,
  resolveAdaptivePair,
  renderMonogramSvg,
  checkIconCompliance,
  collectIconAttributions,
} from "@cch-hq/model-icons/core";

matchVendorByModel("us.anthropic.claude-sonnet-4-5-20250929-v1:0");
// => { vendorSlug: "anthropic", canonicalVendor: "anthropic", displayName: "Anthropic", iconSlug: "anthropic", ... }

matchIconByModel("gemini-2.5-flash-image");
// => { slug: "nanobanana", matchedBy: "subbrand", vendor: { vendorSlug: "google", ... }, meta: { ... } }

const hume = matchIconByVendor("hume")!;
resolveAdaptiveVariant(hume, { variant: "color", theme: "dark" });
// => "square-bg" (darkContrast 1.06 < 3.0)

resolveAdaptivePair(hume, { variant: "color", lowContrastFallback: "circle-bg" });
// => { light: "color", dark: "circle-bg", needsAdaptiveSwitch: true }

checkIconCompliance("openai");
// => { allowed: true, redistribution: "allowed", license: "MIT", ... }

collectIconAttributions(["openai", "claude", "gemini"]);
```

### 4. Raw SVG Strings, Data URIs & Static Files

```ts
import { getIconSvg, getIconDataUri } from "@cch-hq/model-icons/svg-data";

const svg = getIconSvg("claude", "square-bg");
const dataUri = getIconDataUri("deepseek", "circle-bg");
```

Static SVG files are shipped directly in `svg/{color,mono,square-bg,circle-bg}/<slug>.svg` alongside `svg/manifest.json`.

## Subpath Exports

| Subpath | Contents | React required? |
| --- | --- | --- |
| `@cch-hq/model-icons` | Full library (core + react + svg-data + all named icons) | Peer dep |
| `@cch-hq/model-icons/core` | Matching engine, WCAG contrast, monogram, compliance | No |
| `@cch-hq/model-icons/svg-data` | `getIconSvg`, `getIconDataUri`, `SVG_DATA` | No |
| `@cch-hq/model-icons/react` | `<ModelIcon>`, `<VendorIcon>`, `<ModelAvatar>`, `<MonogramIcon>` | Yes |
| `@cch-hq/model-icons/icons/<slug>` | Single tree-shakeable named compound icon | Yes |
| `@cch-hq/model-icons/styles.css` | Zero-flash light/dark contrast switching CSS | No |
| `@cch-hq/model-icons/svg/*` | Static SVG files (`color`, `mono`, `square-bg`, `circle-bg`) | No |
| `@cch-hq/model-icons/manifest.json` | Machine-readable icon & contrast metadata manifest | No |

## Trademarks & Licensing

Code is licensed under [MIT](./LICENSE). All brand marks belong to their respective owners and are included strictly for nominative identification from verified permissive/MIT sources. See [TRADEMARKS.md](./TRADEMARKS.md) for provenance and takedown details.
