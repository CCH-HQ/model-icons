#!/usr/bin/env bun
/**
 * Builds dual ESM (.mjs) + CJS (.cjs) bundles, full TypeScript (.d.ts) declarations,
 * per-icon tree-shakeable entries (`dist/icons/<slug>.{mjs,cjs,d.ts}`), and `dist/styles.css`.
 *
 * ESM uses Bun native code-splitting; CJS shares internal module boundaries cleanly so
 * `dist/index.cjs`, `dist/react/index.cjs`, and `dist/icons/<slug>.cjs` never duplicate
 * `catalog-data`, `svg-data`, or React runtime code.
 */

import { copyFileSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import path from "node:path";
import type { BunPlugin } from "bun";

const rootDir = path.resolve(import.meta.dir, "..");
const srcDir = path.join(rootDir, "src");
const distDir = path.join(rootDir, "dist");

rmSync(distDir, { recursive: true, force: true });
mkdirSync(distDir, { recursive: true });

const iconDir = path.join(srcDir, "icons");
const iconSlugs = readdirSync(iconDir)
  .filter((f) => f.endsWith(".ts") && f !== "index.ts")
  .sort()
  .map((f) => f.slice(0, -3));

const iconEntrypoints = [
  path.join(iconDir, "index.ts"),
  ...iconSlugs.map((s) => path.join(iconDir, `${s}.ts`)),
];

const allEntrypoints = [
  path.join(srcDir, "index.ts"),
  path.join(srcDir, "core/index.ts"),
  path.join(srcDir, "react/index.ts"),
  path.join(srcDir, "svg-data/index.ts"),
  ...iconEntrypoints,
];

const peerExternals = [
  "react",
  "react-dom",
  "react/jsx-runtime",
  "react/jsx-dev-runtime",
];

// 1. Build ESM with native code-splitting & minification
const esmResult = await Bun.build({
  entrypoints: allEntrypoints,
  root: srcDir,
  outdir: distDir,
  target: "browser",
  format: "esm",
  splitting: true,
  minify: true,
  external: peerExternals,
  naming: {
    entry: "[dir]/[name].mjs",
    chunk: "chunks/[name]-[hash].mjs",
  },
});

if (!esmResult.success) {
  for (const log of esmResult.logs) console.error(log);
  throw new Error("Bun.build (esm) failed");
}

// 2. Build CJS with clean shared module boundaries (no duplicate SVG_DATA or React runtime)
// Shared CJS targets (relative to srcDir without extension -> emitted dist relative path):
const sharedCjsTargets = new Set<string>([
  "core/index",
  "core/contrast",
  "svg-data/index",
  "react/create-icon",
  "react/index",
  "icons/index",
  ...iconSlugs.map((s) => `icons/${s}`),
]);

function normalizeSrcRel(importerPath: string, specifier: string): string | null {
  if (!specifier.startsWith(".")) return null;
  const resolved = path.resolve(path.dirname(importerPath), specifier);
  const rel = path
    .relative(srcDir, resolved)
    .split(path.sep)
    .join("/")
    .replace(/\.(?:[cm]?js|tsx?)$/, "");
  return rel;
}

function makeCjsBoundaryPlugin(selfRel: string): BunPlugin {
  return {
    name: "cch-cjs-shared-boundaries",
    setup(build) {
      build.onResolve({ filter: /^\./ }, (args) => {
        const targetRel = normalizeSrcRel(args.importer, args.path);
        if (!targetRel || targetRel === selfRel) return null;
        if (!sharedCjsTargets.has(targetRel)) return null;

        const selfDir = path.dirname(path.join(distDir, `${selfRel}.cjs`));
        const targetAbs = path.join(distDir, `${targetRel}.cjs`);
        let relImport = path.relative(selfDir, targetAbs).split(path.sep).join("/");
        if (!relImport.startsWith(".")) relImport = `./${relImport}`;
        return { path: relImport, external: true };
      });
    },
  };
}

const cjsBuildList: Array<{ entry: string; selfRel: string }> = [
  { entry: path.join(srcDir, "core/contrast.ts"), selfRel: "core/contrast" },
  { entry: path.join(srcDir, "core/index.ts"), selfRel: "core/index" },
  { entry: path.join(srcDir, "svg-data/index.ts"), selfRel: "svg-data/index" },
  { entry: path.join(srcDir, "react/create-icon.tsx"), selfRel: "react/create-icon" },
  { entry: path.join(srcDir, "react/index.ts"), selfRel: "react/index" },
  ...iconSlugs.map((s) => ({
    entry: path.join(iconDir, `${s}.ts`),
    selfRel: `icons/${s}`,
  })),
  { entry: path.join(iconDir, "index.ts"), selfRel: "icons/index" },
  { entry: path.join(srcDir, "index.ts"), selfRel: "index" },
];

// Build CJS units in bounded parallel batches
const BATCH_SIZE = 24;
for (let i = 0; i < cjsBuildList.length; i += BATCH_SIZE) {
  const batch = cjsBuildList.slice(i, i + BATCH_SIZE);
  await Promise.all(
    batch.map(async ({ entry, selfRel }) => {
      const res = await Bun.build({
        entrypoints: [entry],
        root: srcDir,
        outdir: distDir,
        target: "browser",
        format: "cjs",
        splitting: false,
        minify: true,
        external: peerExternals,
        plugins: [makeCjsBoundaryPlugin(selfRel)],
        naming: { entry: "[dir]/[name].cjs" },
      });
      if (!res.success) {
        for (const log of res.logs) console.error(log);
        throw new Error(`Bun.build (cjs) failed for ${selfRel}`);
      }
    }),
  );
}

// 3. Emit full TypeScript declarations via tsc
const tscProc = Bun.spawnSync(
  ["bunx", "tsc", "--emitDeclarationOnly", "--declaration", "--outDir", "dist"],
  { cwd: rootDir, stdout: "inherit", stderr: "inherit" },
);
if (tscProc.exitCode !== 0) {
  throw new Error(`tsc declaration emit failed with exit code ${tscProc.exitCode}`);
}

// 4. Copy standalone stylesheet to dist/styles.css
copyFileSync(
  path.join(srcDir, "styles/model-icons.css"),
  path.join(distDir, "styles.css"),
);

console.log(
  `Built @cch-hq/model-icons: ${allEntrypoints.length} ESM + ${cjsBuildList.length} CJS + .d.ts + styles.css`,
);
