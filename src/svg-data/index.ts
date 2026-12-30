import { matchIconByVendor } from "../core/index.js";
import { SVG_DATA } from "../generated/svg-data.js";
import type { IconVariant } from "../types.js";

export { SVG_DATA };

/**
 * Returns the sanitized inline SVG string for an icon slug, alias, or entity ref.
 * Defaults to the `"color"` variant.
 */
export function getIconSvg(
  slugOrRef: string,
  variant: IconVariant = "color",
): string | null {
  const direct = SVG_DATA[slugOrRef];
  if (direct) return direct[variant] ?? null;

  const resolved = matchIconByVendor(slugOrRef);
  if (!resolved) return null;
  return SVG_DATA[resolved.slug]?.[variant] ?? null;
}

/**
 * Returns an RFC 2397 `data:image/svg+xml;utf8,...` URI for an icon slug, alias, or entity ref.
 * Suitable for `<img src={...} />`, CSS `background-image`, or favicon usage.
 */
export function getIconDataUri(
  slugOrRef: string,
  variant: IconVariant = "color",
): string | null {
  const svg = getIconSvg(slugOrRef, variant);
  if (!svg) return null;
  const encoded = encodeURIComponent(svg)
    .replace(/'/g, "%27")
    .replace(/"/g, "%22");
  return `data:image/svg+xml;utf8,${encoded}`;
}
