#!/usr/bin/env bun
/**
 * Deterministically renders `assets/hero-orbit.gif` (800x600, 4:3 seamless loop)
 * from `demo/hero-gif.html` (`<model-icons-orbit>`) using Playwright Chromium + two-pass ffmpeg
 * + optional gifsicle `-O3 --lossy` optimization.
 *
 * Usage:
 *   bun run scripts/render-hero-gif.ts
 *   bun run scripts/render-hero-gif.ts --frames 60 --delay-cs 7 --max-colors 96 --lossy 45
 *   bun run scripts/render-hero-gif.ts --inspect-dir /tmp/orbit-inspect
 */

import { copyFileSync, existsSync, mkdirSync, mkdtempSync, renameSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const ROOT_DIR = path.resolve(import.meta.dir, "..");
const OUTPUT_GIF = path.join(ROOT_DIR, "assets", "hero-orbit.gif");
const WIDTH = 800;
const HEIGHT = 600;

interface CliOptions {
  frames: number;
  delayCs: number;
  maxColors: number;
  dither: string;
  lossy: number;
  transparent: boolean;
  inspectDir: string | null;
}

function parseArgs(argv: string[]): CliOptions {
  let frames = 60;
  let delayCs = 7; // exact 7 centiseconds (70ms => 14.29 fps, zero GIF timing jitter)
  let maxColors = 96;
  let dither = "none";
  let lossy = 45;
  let transparent = true;
  let inspectDir: string | null = null;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const next = argv[i + 1];
    if (arg === "--frames" && next) {
      frames = Number(next);
      i++;
    } else if (arg === "--delay-cs" && next) {
      delayCs = Number(next);
      i++;
    } else if (arg === "--max-colors" && next) {
      maxColors = Number(next);
      i++;
    } else if (arg === "--dither" && next) {
      dither = next;
      i++;
    } else if (arg === "--lossy" && next) {
      lossy = Number(next);
      i++;
    } else if (arg === "--opaque") {
      transparent = false;
    } else if (arg === "--inspect-dir" && next) {
      inspectDir = path.resolve(next);
      i++;
    }
  }

  return { frames, delayCs, maxColors, dither, lossy, transparent, inspectDir };
}

async function loadPlaywright(): Promise<any> {
  const candidates = [
    "playwright",
    "/home/ding/.local/share/mise/installs/npm-playwright/latest/node_modules/playwright/index.mjs",
    "/home/ding/.local/share/mise/installs/npm-playwright/latest/node_modules/playwright",
  ];
  for (const candidate of candidates) {
    try {
      return await import(candidate);
    } catch {
      // try next candidate
    }
  }
  throw new Error(
    "Could not load Playwright. Install `playwright` or ensure local mise playwright is available.",
  );
}

function startStaticServer(rootDir: string) {
  return Bun.serve({
    port: 0,
    hostname: "127.0.0.1",
    async fetch(req) {
      const url = new URL(req.url);
      let rel = decodeURIComponent(url.pathname).replace(/^\/+/, "");
      if (!rel || rel.endsWith("/")) rel += "index.html";
      const filePath = path.resolve(rootDir, rel);
      if (!filePath.startsWith(rootDir)) {
        return new Response("Forbidden", { status: 403 });
      }
      if (!existsSync(filePath)) {
        return new Response("Not Found", { status: 404 });
      }
      return new Response(Bun.file(filePath));
    },
  });
}

function runFfmpeg(args: string[]) {
  const proc = Bun.spawnSync(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", ...args], {
    stdout: "inherit",
    stderr: "inherit",
  });
  if (proc.exitCode !== 0) {
    throw new Error(`ffmpeg failed with exit code ${proc.exitCode}: ffmpeg ${args.join(" ")}`);
  }
}

function tryOptimizeWithGifsicle(inputGif: string, outputGif: string, lossy: number): boolean {
  const candidates: string[][] = [
    ["gifsicle"],
    ["npx", "-y", "gifsicle"],
  ];
  for (const cmd of candidates) {
    try {
      const proc = Bun.spawnSync(
        [...cmd, "-O3", `--lossy=${lossy}`, inputGif, "-o", outputGif],
        { stdout: "pipe", stderr: "pipe" },
      );
      if (proc.exitCode === 0 && existsSync(outputGif) && statSync(outputGif).size > 0) {
        return true;
      }
    } catch {
      // try next candidate
    }
  }
  return false;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  mkdirSync(path.dirname(OUTPUT_GIF), { recursive: true });

  const workDir = mkdtempSync(path.join(tmpdir(), "model-icons-orbit-gif-"));
  const framesDir = path.join(workDir, "frames");
  mkdirSync(framesDir, { recursive: true });

  const server = startStaticServer(ROOT_DIR);
  const playwright = await loadPlaywright();
  const browser = await playwright.chromium.launch({
    headless: true,
    args: ["--font-render-hinting=none"],
  });

  try {
    const context = await browser.newContext({
      viewport: { width: WIDTH, height: HEIGHT },
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();

    const targetUrl = `http://127.0.0.1:${server.port}/demo/hero-gif.html`;
    await page.goto(targetUrl, { waitUntil: "networkidle", timeout: 30000 });

    const readyInfo = await page.evaluate(async () => {
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }
      const hero = document.getElementById("hero") as any;
      if (!hero || typeof hero.getIconsReady !== "function") {
        throw new Error("Missing #hero <model-icons-orbit> element");
      }
      const allLoaded = await hero.getIconsReady();
      const loadedFonts = Array.from(document.fonts || [])
        .filter((f: any) => f.status === "loaded")
        .map((f: any) => `${f.family}:${f.weight}`);
      return { allLoaded, loadedFonts };
    });

    if (!readyInfo.allLoaded) {
      throw new Error("One or more SVG icons failed to load in <model-icons-orbit>");
    }
    console.log(
      `Loaded all SVG icons cleanly. Active webfonts: ${readyInfo.loadedFonts.join(", ") || "(system fallback)"}`,
    );

    const tau = 2 * Math.PI;
    // Full -2π revolution (counter-clockwise, matching speed="-12") guarantees a 100% seamless loop
    // across all 14 distinct flagship icons with zero seam jump.
    for (let i = 0; i < opts.frames; i++) {
      const angle = -(tau * i) / opts.frames;
      await page.evaluate((a: number) => {
        const hero = document.getElementById("hero") as any;
        hero.setAngle(a);
      }, angle);

      await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => r(undefined))));

      const framePath = path.join(framesDir, `frame_${String(i).padStart(4, "0")}.png`);
      await page.screenshot({
        path: framePath,
        type: "png",
        omitBackground: opts.transparent,
      });
    }

    const palettePath = path.join(workDir, "palette.png");
    const rawGifPath = path.join(workDir, "raw.gif");
    const optGifPath = path.join(workDir, "opt.gif");
    const inputPattern = path.join(framesDir, "frame_%04d.png");
    const framerateExpr = `100/${opts.delayCs}`;

    // Pass 1: generate optimal global palette focusing on animated card differences
    const reserve = opts.transparent ? ":reserve_transparent=1" : ":reserve_transparent=0";
    runFfmpeg([
      "-framerate",
      framerateExpr,
      "-i",
      inputPattern,
      "-vf",
      `palettegen=max_colors=${opts.maxColors}:stats_mode=diff${reserve}`,
      palettePath,
    ]);

    // Pass 2: encode looping GIF with inter-frame transparency diffing
    const ditherExpr =
      opts.dither === "none" ? "dither=none" : `dither=bayer:bayer_scale=${opts.dither}`;
    const alphaArg = opts.transparent ? ":alpha_threshold=128" : "";
    runFfmpeg([
      "-framerate",
      framerateExpr,
      "-i",
      inputPattern,
      "-i",
      palettePath,
      "-lavfi",
      `paletteuse=${ditherExpr}${alphaArg}`,
      "-gifflags",
      "+transdiff+offsetting",
      "-loop",
      "0",
      rawGifPath,
    ]);

    // Optional Pass 3: gifsicle -O3 --lossy optimization (slashes size ~50% while preserving razor-sharp edges)
    const usedGifsicle =
      opts.lossy > 0 && tryOptimizeWithGifsicle(rawGifPath, optGifPath, opts.lossy);
    if (usedGifsicle) {
      copyFileSync(optGifPath, OUTPUT_GIF);
    } else {
      copyFileSync(rawGifPath, OUTPUT_GIF);
    }

    if (opts.inspectDir) {
      mkdirSync(opts.inspectDir, { recursive: true });
      const sampleIndices = [0, Math.floor(opts.frames / 2), opts.frames - 1];
      const labels = ["start", "mid", "end"];
      for (let idx = 0; idx < sampleIndices.length; idx++) {
        const f = sampleIndices[idx]!;
        const src = path.join(framesDir, `frame_${String(f).padStart(4, "0")}.png`);
        copyFileSync(src, path.join(opts.inspectDir, `png-${labels[idx]}.png`));
      }
      runFfmpeg([
        "-i",
        OUTPUT_GIF,
        "-vf",
        `select='eq(n\\,0)+eq(n\\,${Math.floor(opts.frames / 2)})+eq(n\\,${opts.frames - 1})'`,
        "-vsync",
        "0",
        path.join(opts.inspectDir, "gif-frame-%d.png"),
      ]);
    }

    const sizeBytes = statSync(OUTPUT_GIF).size;
    const sizeMb = (sizeBytes / (1024 * 1024)).toFixed(2);
    const fps = 100 / opts.delayCs;
    const durationSec = ((opts.frames * opts.delayCs) / 100).toFixed(2);
    console.log(
      `Rendered ${OUTPUT_GIF} (${WIDTH}x${HEIGHT}, ${opts.frames} frames @ ${fps.toFixed(2)} fps = ${durationSec}s, gifsicle=${usedGifsicle ? `lossy=${opts.lossy}` : "none"}, ${sizeBytes} bytes / ${sizeMb} MB)`,
    );
  } finally {
    await browser.close();
    server.stop(true);
    rmSync(workDir, { recursive: true, force: true });
  }
}

await main();
