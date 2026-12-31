import type {
  AdaptiveVariantOptions,
  AdaptiveVariantPair,
  IconMeta,
  IconVariant,
  ResolvedIcon,
} from "../types.js";

const DEFAULT_MIN_CONTRAST = 3.0;
const DEFAULT_LIGHT_MIN_CONTRAST = 1.65;

function unwrapMeta(icon: ResolvedIcon | IconMeta): IconMeta {
  return "meta" in icon ? icon.meta : icon;
}

/**
 * Resolves the optimal SVG variant for an icon on a given surface theme (`light` or `dark`).
 *
 * - For `variant === "color"`:
 *   - On `light` surfaces (`#FFFFFF`), vibrant saturated brand logos (`>= 1.65`, e.g. NVIDIA green,
 *     Cloudflare orange, Alibaba orange, Perplexity teal) stay crisp as transparent `"color"`
 *     without wrapping in an ugly dark box. Only genuinely white/ultra-pale marks (`< 1.65`)
 *     fall back to `lowContrastFallback`.
 *   - On `dark` surfaces (`#09090B`), full WCAG `3.0` protection switches dark-ink marks to
 *     `lowContrastFallback` (`"square-bg"` — white tile — or `"circle-bg"` or `"mono"`).
 * - For `usesCurrentColor` icons:
 *   - In `renderMode: "inline"`, `currentColor` inherits CSS text color and stays legible
 *     in both themes, so `"color"` is kept.
 *   - In `renderMode: "img"`, `<img>` cannot inherit CSS `currentColor` (browsers render
 *     it black `#000000`), so in `theme: "dark"` it automatically switches to
 *     `lowContrastFallback` (defaulting to `"square-bg"` if fallback is `"mono"`).
 * - For `variant === "mono"` in `renderMode: "img"` + `theme: "dark"`, protects dark-mode
 *   visibility by switching to `lowContrastFallback` when it is `"square-bg"` or `"circle-bg"`.
 */
export function resolveAdaptiveVariant(
  icon: ResolvedIcon | IconMeta,
  options: AdaptiveVariantOptions = {},
): IconVariant {
  const meta = unwrapMeta(icon);
  const variant = options.variant ?? "color";
  const theme = options.theme ?? "light";
  const lowContrastFallback = options.lowContrastFallback ?? "square-bg";
  const minContrast =
    options.minContrast ??
    (theme === "light" ? DEFAULT_LIGHT_MIN_CONTRAST : DEFAULT_MIN_CONTRAST);
  const renderMode = options.renderMode ?? "inline";

  if (variant === "square-bg" || variant === "circle-bg") {
    return variant;
  }

  if (variant === "mono") {
    if (
      renderMode === "img" &&
      theme === "dark" &&
      (lowContrastFallback === "square-bg" || lowContrastFallback === "circle-bg")
    ) {
      return lowContrastFallback;
    }
    return "mono";
  }

  // variant === "color"
  if (lowContrastFallback === "none") {
    return "color";
  }

  if (meta.usesCurrentColor) {
    if (renderMode === "img" && theme === "dark") {
      return lowContrastFallback === "mono" ? "square-bg" : lowContrastFallback;
    }
    // Hybrid currentColor + low-contrast concrete accents in img mode on dark
    if (renderMode === "inline") {
      return "color";
    }
  }

  const contrast = theme === "dark" ? meta.darkContrast : meta.lightContrast;
  if (contrast !== null && contrast < minContrast) {
    return lowContrastFallback;
  }

  return "color";
}

/**
 * Resolves the light/dark variant pair for zero-flash SSR/SSG dual-mode rendering.
 */
export function resolveAdaptivePair(
  icon: ResolvedIcon | IconMeta,
  options: Omit<AdaptiveVariantOptions, "theme"> = {},
): AdaptiveVariantPair {
  const light = resolveAdaptiveVariant(icon, { ...options, theme: "light" });
  const dark = resolveAdaptiveVariant(icon, { ...options, theme: "dark" });
  return {
    light,
    dark,
    needsAdaptiveSwitch: light !== dark,
  };
}
