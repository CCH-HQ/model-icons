import { describe, expect, it } from "bun:test";
import {
  checkIconCompliance,
  collectIconAttributions,
  matchIconByVendor,
  pickMonogramColor,
  renderMonogramSvg,
  resolveAdaptivePair,
  resolveAdaptiveVariant,
} from "../src/core/index.js";
import { COMPLIANCE_BY_REF, ICONS_BY_SLUG } from "../src/generated/catalog-data.js";

function hexLuminance(hex: string): number {
  const clean = hex.replace("#", "");
  const r = Number.parseInt(clean.slice(0, 2), 16) / 255;
  const g = Number.parseInt(clean.slice(2, 4), 16) / 255;
  const b = Number.parseInt(clean.slice(4, 6), 16) / 255;
  const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function contrastRatio(a: string, b: string): number {
  const la = hexLuminance(a);
  const lb = hexLuminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

describe("WCAG automatic contrast switching", () => {
  it("switches low-contrast-dark color icons to square-bg or circle-bg in dark mode", () => {
    const hume = matchIconByVendor("hume")!;
    expect(hume.meta.lowContrastDark).toBe(true);
    expect(hume.meta.darkContrast).not.toBeNull();
    expect(hume.meta.darkContrast!).toBeLessThan(3.0);

    expect(resolveAdaptiveVariant(hume, { variant: "color", theme: "light" })).toBe("color");
    expect(resolveAdaptiveVariant(hume, { variant: "color", theme: "dark" })).toBe("square-bg");
    expect(
      resolveAdaptiveVariant(hume, {
        variant: "color",
        theme: "dark",
        lowContrastFallback: "circle-bg",
      }),
    ).toBe("circle-bg");
    expect(
      resolveAdaptiveVariant(hume, {
        variant: "color",
        theme: "dark",
        lowContrastFallback: "none",
      }),
    ).toBe("color");

    const pair = resolveAdaptivePair(hume, {
      variant: "color",
      lowContrastFallback: "square-bg",
    });
    expect(pair).toEqual({
      light: "color",
      dark: "square-bg",
      needsAdaptiveSwitch: true,
    });
  });

  it("switches low-contrast-light color icons to square-bg or circle-bg in light mode", () => {
    const openrouter = matchIconByVendor("openrouter")!;
    expect(openrouter.meta.lowContrastLight).toBe(true);
    expect(openrouter.meta.lightContrast).not.toBeNull();
    expect(openrouter.meta.lightContrast!).toBeLessThan(3.0);

    expect(resolveAdaptiveVariant(openrouter, { variant: "color", theme: "light" })).toBe(
      "square-bg",
    );
    expect(resolveAdaptiveVariant(openrouter, { variant: "color", theme: "dark" })).toBe("color");

    const pair = resolveAdaptivePair(openrouter, {
      variant: "color",
      lowContrastFallback: "circle-bg",
    });
    expect(pair).toEqual({
      light: "circle-bg",
      dark: "color",
      needsAdaptiveSwitch: true,
    });
  });

  it("handles usesCurrentColor differently in inline vs img renderMode", () => {
    const openai = matchIconByVendor("openai")!;
    expect(openai.meta.usesCurrentColor).toBe(true);

    // Inline SVG inherits CSS currentColor cleanly in both themes
    expect(
      resolveAdaptivePair(openai, {
        variant: "color",
        renderMode: "inline",
      }),
    ).toEqual({
      light: "color",
      dark: "color",
      needsAdaptiveSwitch: false,
    });

    // External <img> cannot inherit currentColor (renders black), so dark mode auto-switches!
    expect(
      resolveAdaptivePair(openai, {
        variant: "color",
        renderMode: "img",
        lowContrastFallback: "square-bg",
      }),
    ).toEqual({
      light: "color",
      dark: "square-bg",
      needsAdaptiveSwitch: true,
    });

    // Same protection applies to mono variant in <img> mode
    expect(
      resolveAdaptivePair(openai, {
        variant: "mono",
        renderMode: "img",
        lowContrastFallback: "circle-bg",
      }),
    ).toEqual({
      light: "mono",
      dark: "circle-bg",
      needsAdaptiveSwitch: true,
    });
  });

  it("keeps vibrant saturated brand marks transparent on light surfaces (>= 1.65:1) instead of wrapping in a dark tile", () => {
    const nvidia = matchIconByVendor("nvidia")!;
    expect(resolveAdaptiveVariant(nvidia, { variant: "color", theme: "light" })).toBe("color");
    const cloudflare = matchIconByVendor("cloudflare")!;
    expect(resolveAdaptiveVariant(cloudflare, { variant: "color", theme: "light" })).toBe("color");
  });

  it("never overrides explicitly requested square-bg or circle-bg variants", () => {
    const qwen = matchIconByVendor("qwen")!;
    expect(resolveAdaptivePair(qwen, { variant: "square-bg" })).toEqual({
      light: "square-bg",
      dark: "square-bg",
      needsAdaptiveSwitch: false,
    });
    expect(resolveAdaptivePair(qwen, { variant: "circle-bg" })).toEqual({
      light: "circle-bg",
      dark: "circle-bg",
      needsAdaptiveSwitch: false,
    });
  });
});

describe("Compliance & Attribution helpers", () => {
  it("reports allowed MIT provenance for bundled icons", () => {
    const report = checkIconCompliance("openai");
    expect(report.allowed).toBe(true);
    expect(report.redistribution).toBe("allowed");
    expect(report.license).toBeTruthy();
    expect(report.rightsUrl).toMatch(/^https:\/\//);
    expect(report.trademarkNotice).toContain("trademark");
  });

  it("reports linkOnly status when non-bundled registry orgs exist, or verifies attributed coverage when none remain", () => {
    const linkOnlyEntry = Object.entries(COMPLIANCE_BY_REF).find(
      ([, entry]) => entry.redistribution === "linkOnly",
    );
    if (linkOnlyEntry) {
      const [ref, entry] = linkOnlyEntry;
      const report = checkIconCompliance(ref);
      expect(report.found).toBe(true);
      expect(report.allowed).toBe(false);
      expect(report.redistribution).toBe("linkOnly");
      expect(report.attributionRequired).toBe(true);
      expect(report.slug).toBe(entry.slug);
      expect(report.trademarkNotice).toContain("trademark");
      return;
    }

    const attributedEntry = Object.values(ICONS_BY_SLUG).find(
      (meta) => meta.redistribution === "attributed",
    );
    expect(attributedEntry).toBeDefined();
    const report = checkIconCompliance(attributedEntry!.slug);
    expect(report.found).toBe(true);
    expect(report.allowed).toBe(true);
    expect(report.redistribution).toBe("attributed");
    expect(report.attributionRequired).toBe(true);
    expect(report.source).toMatch(/^https?:\/\//);
    expect(report.rightsUrl).toMatch(/^https?:\/\//);
    expect(report.trademarkNotice).toContain("trademark");
  });

  it("verifies attributed icons in the catalog expose allowed=true and mandatory attribution metadata", () => {
    const attributedEntries = Object.values(ICONS_BY_SLUG).filter(
      (meta) => meta.redistribution === "attributed",
    );
    for (const entry of attributedEntries) {
      const report = checkIconCompliance(entry.slug);
      expect(report.found).toBe(true);
      expect(report.allowed).toBe(true);
      expect(report.redistribution).toBe("attributed");
      expect(report.attributionRequired).toBe(true);
      expect(report.source).toMatch(/^https?:\/\//);
      expect(report.rightsUrl).toMatch(/^https?:\/\//);
      expect(report.attributionText).toContain(entry.displayName);
      expect(report.trademarkNotice).toContain("trademark");
    }
    if (attributedEntries.length > 0) {
      const collected = collectIconAttributions([attributedEntries[0]!.slug]);
      expect(collected).toHaveLength(1);
      expect(collected[0]!.slug).toBe(attributedEntries[0]!.slug);
      expect(collected[0]!.source).toBe(attributedEntries[0]!.source);
    }
  });

  it("handles unknown entities and CC0 vs MIT attribution requirements in checkIconCompliance", () => {
    const unknown = checkIconCompliance("totally-nonexistent-vendor-xyz-999");
    expect(unknown.found).toBe(false);
    expect(unknown.allowed).toBe(false);
    expect(unknown.redistribution).toBe("unknown");
    expect(unknown.slug).toBeNull();
    expect(unknown.displayName).toBeNull();
    expect(unknown.license).toBeNull();
    expect(unknown.rightsUrl).toBeNull();
    expect(unknown.source).toBeNull();
    expect(unknown.attributionRequired).toBe(false);
    expect(unknown.attributionText).toBeNull();
    expect(unknown.trademarkNotice).toContain("trademark");

    const cc0Entry = Object.values(ICONS_BY_SLUG).find(
      (meta) => meta.redistribution === "allowed" && meta.license.toUpperCase() === "CC0-1.0",
    );
    if (cc0Entry) {
      const report = checkIconCompliance(cc0Entry.slug);
      expect(report.found).toBe(true);
      expect(report.allowed).toBe(true);
      expect(report.attributionRequired).toBe(false);
    }
  });

  it("deduplicates and sorts attribution entries", () => {
    const entries = collectIconAttributions(["openai", "gpt-4o", "claude", "anthropic", "unknown-xyz"]);
    expect(entries.length).toBeGreaterThanOrEqual(2);
    const slugs = entries.map((e) => e.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(slugs).toContain("openai");
    expect(slugs).toContain("claude");
  });
});

describe("Deterministic Monogram generator", () => {
  it("is deterministic, supports all 4 variants, escapes XML, and satisfies WCAG AA >= 4.5:1", () => {
    const svgA = renderMonogramSvg("Acme AI", { variant: "square-bg" });
    const svgB = renderMonogramSvg("Acme AI", { variant: "square-bg" });
    expect(svgA).toBe(svgB);
    expect(svgA).toContain(">AA<");
    expect(svgA).toContain("<rect ");

    const circle = renderMonogramSvg("Deep Thought", { variant: "circle-bg" });
    expect(circle).toContain("<circle ");
    expect(circle).toContain(">DT<");

    const mono = renderMonogramSvg("OpenAI", { variant: "mono" });
    expect(mono).toContain('fill="currentColor"');

    const color = renderMonogramSvg("X & <Y>", { variant: "color" });
    expect(color).not.toContain("<Y>");

    // Verify WCAG AA contrast >= 4.5:1 across 30 diverse labels
    const labels = [
      "Alpha", "Beta", "Gamma", "Delta", "Epsilon", "Zeta", "Eta", "Theta",
      "Iota", "Kappa", "Lambda", "Mu", "Nu", "Xi", "Omicron", "Pi", "Rho",
      "Sigma", "Tau", "Upsilon", "Phi", "Chi", "Psi", "Omega", "Acme-1",
      "Foo Bar", "Z9", "Kimi", "TwelveLabs", "QuiverAI",
    ];
    for (const label of labels) {
      const bgHex = pickMonogramColor(label);
      expect(contrastRatio(bgHex, "#FFFFFF")).toBeGreaterThanOrEqual(4.5);
    }
  });
});
