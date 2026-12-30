import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dir, "..");

describe("Orbit Cards demo integration and README hero GIF", () => {
  test("demo/orbit-cards.js faithfully implements <motion-orbit-cards>", () => {
    const filePath = path.join(ROOT, "demo", "orbit-cards.js");
    expect(existsSync(filePath)).toBe(true);

    const source = readFileSync(filePath, "utf8");
    expect(source).toContain("const tag = 'motion-orbit-cards'");
    expect(source).toContain("customElements.define(tag, OrbitCards)");
    expect(source).toContain("attachShadow({ mode: 'open' })");
    expect(source).toContain("static get observedAttributes()");
    expect(source).toContain("return ['heading', 'accent', 'speed']");
    expect(source).toContain("'orbit-turn'");
    expect(source).toContain("'reveal-change'");
    expect(source).toContain("ArrowLeft");
    expect(source).toContain("ArrowRight");
    expect(source).toContain(":focus-visible");
    expect(source).toContain("prefers-reduced-motion");
    expect(source).toContain("IntersectionObserver");
    expect(source).toContain("disconnectedCallback()");
    expect(source).toContain("#2b6fdd");
    expect(source).toContain("#4572ed");
    expect(source).toContain("#6075fd");
    expect(source).toContain("#eaff6d");
    expect(source).toContain("letter-spacing:0");
  });

  test("demo/index.html embeds the exact <motion-orbit-cards> showcase element", () => {
    const htmlPath = path.join(ROOT, "demo", "index.html");
    expect(existsSync(htmlPath)).toBe(true);

    const html = readFileSync(htmlPath, "utf8");
    expect(html).toContain(
      '<motion-orbit-cards heading="UI in" accent="motion." speed="-12"></motion-orbit-cards>',
    );
    expect(html).toContain("./orbit-cards.js");
    expect(html).toContain("./icons-orbit.js");
    expect(html).toContain("<model-icons-orbit");
  });

  test("all 4 official Orbit Cards WebP media assets exist and have valid RIFF/WEBP headers", () => {
    const expectedFiles = ["cover.webp", "amber.webp", "mono.webp", "prism-still.webp"];
    for (const fileName of expectedFiles) {
      const mediaPath = path.join(ROOT, "demo", "media", fileName);
      expect(existsSync(mediaPath)).toBe(true);
      const buf = readFileSync(mediaPath);
      expect(buf.length).toBeGreaterThan(1024);
      expect(buf.subarray(0, 4).toString("ascii")).toBe("RIFF");
      expect(buf.subarray(8, 12).toString("ascii")).toBe("WEBP");
    }
  });

  test("demo/icons-orbit.js references 14 flagship SVG icons that all exist in svg/", () => {
    const iconsOrbitPath = path.join(ROOT, "demo", "icons-orbit.js");
    expect(existsSync(iconsOrbitPath)).toBe(true);
    const source = readFileSync(iconsOrbitPath, "utf8");

    const flagshipSlugs = [
      "openai",
      "claude",
      "gemini",
      "deepseek",
      "qwen",
      "grok",
      "meta",
      "mistral",
      "kimi",
      "zhipu",
      "doubao",
      "minimax",
      "anthropic",
      "cursor",
    ];
    for (const slug of flagshipSlugs) {
      expect(source).toContain(`slug: '${slug}'`);
      for (const variant of ["color", "mono", "square-bg", "circle-bg"]) {
        const svgPath = path.join(ROOT, "svg", variant, `${slug}.svg`);
        expect(existsSync(svgPath)).toBe(true);
      }
    }
  });

  test("assets/hero-orbit.gif exists, is a valid 800x600 GIF89a, and stays under 3 MB", () => {
    const gifPath = path.join(ROOT, "assets", "hero-orbit.gif");
    expect(existsSync(gifPath)).toBe(true);

    const stats = statSync(gifPath);
    expect(stats.size).toBeGreaterThan(50_000);
    expect(stats.size).toBeLessThan(3 * 1024 * 1024);

    const buf = readFileSync(gifPath);
    expect(buf.subarray(0, 6).toString("ascii")).toBe("GIF89a");
    const width = buf.readUInt16LE(6);
    const height = buf.readUInt16LE(8);
    expect(width).toBe(800);
    expect(height).toBe(600);
  });

  test("README files reference raw GitHub hero-orbit.gif and package.json excludes demo/assets from npm tarball", () => {
    const rawUrl = "https://raw.githubusercontent.com/CCH-HQ/model-icons/main/assets/hero-orbit.gif";
    const readmeEn = readFileSync(path.join(ROOT, "README.md"), "utf8");
    const readmeZh = readFileSync(path.join(ROOT, "README.zh-CN.md"), "utf8");
    expect(readmeEn).toContain(rawUrl);
    expect(readmeZh).toContain(rawUrl);
    expect(readmeEn).toContain("demo/index.html");
    expect(readmeZh).toContain("demo/index.html");

    const pkg = JSON.parse(readFileSync(path.join(ROOT, "package.json"), "utf8")) as {
      files: string[];
    };
    expect(pkg.files).toEqual([
      "dist",
      "svg",
      "LICENSE",
      "TRADEMARKS.md",
      "README.md",
      "README.zh-CN.md",
    ]);
    expect(pkg.files).not.toContain("assets");
    expect(pkg.files).not.toContain("demo");
  });
});
