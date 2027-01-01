import { describe, expect, it } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  Ai302,
  Ai360,
  Claude,
  Gemini,
  Hume,
  listIcons,
  ModelAvatar,
  ModelIcon,
  MonogramIcon,
  OpenAI,
  OpenRouter,
  Qwen,
  VendorIcon,
  ZeroOneAI,
} from "../src/index.js";
import { getIconDataUri, getIconSvg } from "../src/svg-data/index.js";
import type { IconVariant } from "../src/types.js";

const ROOT_DIR = path.resolve(import.meta.dir, "..");

describe("React SSR rendering & adaptive contrast markup", () => {
  it("renders <ModelIcon> with dual-slot auto-contrast for low-contrast icons", () => {
    const html = renderToStaticMarkup(
      createElement(ModelIcon, { model: "qwen3-235b-a22b", size: 28 }),
    );
    expect(html).toContain('data-icon="qwen"');
    expect(html).toContain('data-variant-light="color"');
    expect(html).toContain('data-variant-dark="square-bg"');
    expect(html).toContain("cch-mi-light");
    expect(html).toContain("cch-mi-dark");
    expect(html).toContain("width:28px;height:28px");
  });

  it("renders a single lightweight SVG when inline currentColor works in both themes", () => {
    const html = renderToStaticMarkup(
      createElement(ModelIcon, { model: "gpt-5.4", size: 24 }),
    );
    expect(html).toContain('data-icon="openai"');
    expect(html).toContain('data-variant="color"');
    expect(html).not.toContain("cch-mi-dark");
    expect(html).toContain("<svg");
  });

  it("protects currentColor icons in img mode (baseUrl) with dual-slot switching", () => {
    const html = renderToStaticMarkup(
      createElement(ModelIcon, {
        model: "gpt-5.4",
        baseUrl: "/assets/icons",
        lowContrastFallback: "circle-bg",
      }),
    );
    expect(html).toContain('src="/assets/icons/color/openai.svg"');
    expect(html).toContain('src="/assets/icons/circle-bg/openai.svg"');
    expect(html).toContain("cch-mi-light");
    expect(html).toContain("cch-mi-dark");
  });

  it("renders monogram fallback vs null for unknown models", () => {
    const monoFallback = renderToStaticMarkup(
      createElement(ModelIcon, { model: "totally-unknown-vendor-xyz", size: 24 }),
    );
    expect(monoFallback).toContain('data-icon="monogram"');
    expect(monoFallback).toContain("<svg");

    const noneFallback = renderToStaticMarkup(
      createElement(ModelIcon, {
        model: "totally-unknown-vendor-xyz",
        fallback: "none",
      }),
    );
    expect(noneFallback).toBe("");
  });

  it("renders <VendorIcon>, <ModelAvatar>, and <MonogramIcon>", () => {
    const vendorHtml = renderToStaticMarkup(
      createElement(VendorIcon, { vendor: "amazon-bedrock", title: "AWS Bedrock" }),
    );
    expect(vendorHtml).toContain('data-icon="bedrock"');
    expect(vendorHtml).toContain('role="img"');
    expect(vendorHtml).toContain('aria-label="AWS Bedrock"');

    const avatarHtml = renderToStaticMarkup(
      createElement(ModelAvatar, { model: "deepseek-r1", shape: "circle", size: 36 }),
    );
    expect(avatarHtml).toContain('data-icon="deepseek"');
    expect(avatarHtml).toContain('data-variant="circle-bg"');
    expect(avatarHtml).toContain("border-radius:9999px");

    const monogramHtml = renderToStaticMarkup(
      createElement(MonogramIcon, { label: "Test Lab", variant: "square-bg", size: 24 }),
    );
    expect(monogramHtml).toContain(">TL<");
  });

  it("renders named compound components & all 4 sub-variants", () => {
    expect(renderToStaticMarkup(createElement(OpenAI, { size: 24 }))).toContain('data-icon="openai"');
    expect(renderToStaticMarkup(createElement(OpenAI.Color, { size: 24 }))).toContain("<svg");
    expect(renderToStaticMarkup(createElement(OpenAI.Mono, { size: 24 }))).toContain('data-variant="mono"');
    expect(renderToStaticMarkup(createElement(OpenAI.SquareBg, { size: 32 }))).toContain('data-variant="square-bg"');
    expect(renderToStaticMarkup(createElement(OpenAI.CircleBg, { size: 32 }))).toContain('data-variant="circle-bg"');

    expect(renderToStaticMarkup(createElement(Claude.SquareBg))).toContain('data-icon="claude"');
    expect(renderToStaticMarkup(createElement(Gemini.CircleBg))).toContain('data-icon="gemini"');
    expect(renderToStaticMarkup(createElement(Qwen, { theme: "dark" }))).toContain('data-variant="square-bg"');
    expect(renderToStaticMarkup(createElement(Hume, { theme: "dark", lowContrastFallback: "circle-bg" }))).toContain(
      'data-variant="circle-bg"',
    );
    expect(renderToStaticMarkup(createElement(OpenRouter, { theme: "light" }))).toContain(
      'data-variant="square-bg"',
    );
    expect(renderToStaticMarkup(createElement(ZeroOneAI))).toContain('data-icon="01-ai"');
    expect(renderToStaticMarkup(createElement(Ai360))).toContain('data-icon="ai360"');
    expect(renderToStaticMarkup(createElement(Ai302))).toContain('data-icon="ai302"');
  });
});

describe("Static SVG assets, sanitization & zero DOM ID collisions", () => {
  const variants: IconVariant[] = ["color", "mono", "square-bg", "circle-bg"];

  it("ships all 4 sanitized SVG files per icon with globally unique DOM IDs", () => {
    const icons = listIcons();
    expect(icons.length).toBeGreaterThanOrEqual(270);

    const seenIds = new Map<string, string>();
    const idRe = /\bid="([^"]+)"/g;
    const dangerousRe = /<(?:script|foreignObject|iframe|object|embed)\b|\bon[a-z]+\s*=/i;

    for (const icon of icons) {
      for (const variant of variants) {
        const svgPath = path.join(ROOT_DIR, "svg", variant, `${icon.slug}.svg`);
        expect(existsSync(svgPath)).toBe(true);
        const raw = readFileSync(svgPath, "utf8").trim();
        if (icon.redistribution === "attributed") {
          expect(raw).toMatch(
            /^<!--\s*Source:\s*https?:\/\/[\s\S]*?(?:copyright|trademark)[\s\S]*?-->\s*<svg\s/i,
          );
        } else {
          expect(raw.replace(/^(?:<!--[\s\S]*?-->\s*)*/, "")).toStartWith("<svg ");
        }
        expect(raw).toContain("</svg>");
        expect(dangerousRe.test(raw)).toBe(false);

        const apiSvg = getIconSvg(icon.slug, variant);
        expect(apiSvg).toBe(raw);

        for (const m of raw.matchAll(idRe)) {
          const id = m[1]!;
          const owner = `${icon.slug}:${variant}`;
          const prev = seenIds.get(id);
          if (prev) {
            throw new Error(`Duplicate SVG DOM id "${id}" in ${owner} (already in ${prev})`);
          }
          seenIds.set(id, owner);
        }
      }
    }

    const dataUri = getIconDataUri("claude", "square-bg");
    expect(dataUri).toStartWith("data:image/svg+xml;utf8,");
  });
});
