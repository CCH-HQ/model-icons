import type { MonogramOptions } from "../types.js";

/**
 * Curated 16-color palette where EVERY background + `#FFFFFF` foreground pair
 * exceeds WCAG 2.1 AA contrast (>= 5.0:1).
 */
const MONOGRAM_PALETTE: readonly string[] = [
  "#1D4ED8", // Blue 700 (6.7:1)
  "#0F766E", // Teal 700 (5.4:1)
  "#6D28D9", // Violet 700 (7.2:1)
  "#BE123C", // Rose 700 (6.4:1)
  "#B45309", // Amber 700 (5.0:1)
  "#15803D", // Green 700 (5.1:1)
  "#4338CA", // Indigo 700 (7.9:1)
  "#A21CAF", // Fuchsia 700 (6.6:1)
  "#0369A1", // Sky 700 (5.9:1)
  "#C2410C", // Orange 700 (5.2:1)
  "#334155", // Slate 700 (10.4:1)
  "#7E22CE", // Purple 700 (7.0:1)
  "#0E7490", // Cyan 700 (5.4:1)
  "#9D174D", // Pink 800 (8.1:1)
  "#3F6212", // Lime 800 (7.3:1)
  "#3730A3", // Indigo 800 (9.7:1)
];

function fnv1aHash(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Extracts deterministic 1-2 character uppercase initials from a vendor/model label.
 */
export function extractMonogramInitials(label: string): string {
  const cleaned = label.trim().replace(/^@/, "");
  if (!cleaned) return "?";

  // Split camelCase and separator boundaries
  const spaced = cleaned
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[^a-zA-Z0-9\u4e00-\u9fff]+/g, " ")
    .trim();

  const tokens = spaced.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) {
    return cleaned.slice(0, 2).toUpperCase();
  }

  const first = tokens[0]!;
  // If CJK single-character leading word, take first char
  if (/^[\u4e00-\u9fff]/.test(first)) {
    return first.slice(0, 1);
  }

  if (tokens.length >= 2) {
    const second = tokens[1]!;
    return `${first[0] ?? ""}${second[0] ?? ""}`.toUpperCase();
  }

  if (first.length === 1) {
    return first.toUpperCase();
  }

  return first.slice(0, 2).toUpperCase();
}

/**
 * Deterministically picks a WCAG AA (>= 5.0:1 against `#FFFFFF`) palette color for a label.
 */
export function pickMonogramColor(label: string): string {
  const key = label.trim().toLowerCase() || "unknown";
  const idx = fnv1aHash(key) % MONOGRAM_PALETTE.length;
  return MONOGRAM_PALETTE[idx]!;
}

/**
 * Renders a deterministic, accessible inline SVG monogram fallback for any unknown
 * model or vendor label across all 4 variants (`color`, `mono`, `square-bg`, `circle-bg`).
 */
export function renderMonogramSvg(label: string, options: MonogramOptions = {}): string {
  const variant = options.variant ?? "square-bg";
  const isTile = variant === "square-bg" || variant === "circle-bg";
  const size = options.size ?? (isTile ? 64 : 24);
  const initials = escapeXml(extractMonogramInitials(label));
  const bgColor = pickMonogramColor(label);

  if (variant === "mono") {
    const fontSize = initials.length === 1 ? 13 : 10.5;
    return (
      `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none">` +
      `<rect x="1.5" y="1.5" width="21" height="21" rx="5" stroke="currentColor" stroke-width="1.6"/>` +
      `<text x="12" y="12" dy="0.35em" text-anchor="middle" fill="currentColor" ` +
      `font-family="ui-sans-serif,system-ui,-apple-system,sans-serif" font-size="${fontSize}" font-weight="700">${initials}</text>` +
      `</svg>`
    );
  }

  if (variant === "color") {
    const fontSize = initials.length === 1 ? 12.5 : 10;
    return (
      `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none">` +
      `<rect width="24" height="24" rx="6" fill="${bgColor}"/>` +
      `<text x="12" y="12" dy="0.35em" text-anchor="middle" fill="#FFFFFF" ` +
      `font-family="ui-sans-serif,system-ui,-apple-system,sans-serif" font-size="${fontSize}" font-weight="700">${initials}</text>` +
      `</svg>`
    );
  }

  const fontSize = initials.length === 1 ? 30 : 24;
  const shape =
    variant === "circle-bg"
      ? `<circle cx="32" cy="32" r="32" fill="${bgColor}"/>`
      : `<rect width="64" height="64" rx="12" fill="${bgColor}"/>`;

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64" fill="none">` +
    shape +
    `<text x="32" y="32" dy="0.35em" text-anchor="middle" fill="#FFFFFF" ` +
    `font-family="ui-sans-serif,system-ui,-apple-system,sans-serif" font-size="${fontSize}" font-weight="700">${initials}</text>` +
    `</svg>`
  );
}
