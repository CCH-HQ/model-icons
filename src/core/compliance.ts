import { COMPLIANCE_BY_REF, ICONS_BY_SLUG } from "../generated/catalog-data.js";
import type { IconAttributionEntry, IconComplianceReport } from "../types.js";
import { matchIconByVendor } from "./match.js";

export const DEFAULT_TRADEMARK_NOTICE =
  "All brand names, logos, and trademarks are the property of their respective owners and are used strictly for nominative identification.";

function formatAttribution(displayName: string, license: string, source: string): string {
  return `${displayName} icon — License: ${license} (${source})`;
}

/**
 * Returns licensing, redistribution, origin, and attribution metadata for an icon slug,
 * alias, or `model-registry` entity reference (including `linkOnly` / non-redistributable
 * organizations that are intentionally excluded from bundled SVGs).
 */
export function checkIconCompliance(slugOrRef: string): IconComplianceReport {
  const trimmed = slugOrRef.trim();
  const normalized = trimmed.toLowerCase();

  // 1. Direct match against shipped allowed / attributed icons
  const resolved = matchIconByVendor(trimmed);
  if (resolved) {
    const { meta } = resolved;
    const isPermissiveWithNotice =
      meta.license.toUpperCase() !== "CC0-1.0" || meta.redistribution === "attributed";
    return {
      query: slugOrRef,
      found: true,
      slug: meta.slug,
      displayName: meta.displayName,
      allowed: meta.redistribution === "allowed" || meta.redistribution === "attributed",
      redistribution: meta.redistribution,
      license: meta.license,
      rightsUrl: meta.rightsUrl,
      origin: meta.origin,
      source: meta.source,
      attributionRequired: isPermissiveWithNotice,
      attributionText: formatAttribution(meta.displayName, meta.license, meta.source),
      trademarkNotice: DEFAULT_TRADEMARK_NOTICE,
    };
  }

  // 2. Check registry non-allowed / linkOnly entries by exact ref or org slug
  const directNonAllowed =
    COMPLIANCE_BY_REF[normalized] ??
    COMPLIANCE_BY_REF[`org:${normalized}/${normalized}`] ??
    Object.values(COMPLIANCE_BY_REF).find(
      (entry) =>
        entry.slug.toLowerCase() === normalized ||
        entry.displayName.toLowerCase() === normalized,
    );

  if (directNonAllowed) {
    return {
      query: slugOrRef,
      found: true,
      slug: directNonAllowed.slug,
      displayName: directNonAllowed.displayName,
      allowed: false,
      redistribution: directNonAllowed.redistribution,
      license: directNonAllowed.license,
      rightsUrl: directNonAllowed.rightsUrl,
      origin: directNonAllowed.origin,
      source: directNonAllowed.source,
      attributionRequired: true,
      attributionText: directNonAllowed.source
        ? `${directNonAllowed.displayName} brand mark is ${directNonAllowed.redistribution} (not bundled; see ${directNonAllowed.rightsUrl ?? directNonAllowed.source})`
        : null,
      trademarkNotice: DEFAULT_TRADEMARK_NOTICE,
    };
  }

  // 3. Unknown entity
  return {
    query: slugOrRef,
    found: false,
    slug: null,
    displayName: null,
    allowed: false,
    redistribution: "unknown",
    license: null,
    rightsUrl: null,
    origin: null,
    source: null,
    attributionRequired: false,
    attributionText: null,
    trademarkNotice: DEFAULT_TRADEMARK_NOTICE,
  };
}

/**
 * Collects deduplicated, deterministically sorted attribution entries for a list of
 * icon slugs, vendor names, or entity refs used in an application.
 */
export function collectIconAttributions(inputs: readonly string[]): IconAttributionEntry[] {
  const seen = new Set<string>();
  const entries: IconAttributionEntry[] = [];

  for (const input of inputs) {
    const resolved = matchIconByVendor(input);
    const slug = resolved?.slug ?? (ICONS_BY_SLUG[input.trim().toLowerCase()] ? input.trim().toLowerCase() : null);
    if (!slug || seen.has(slug)) continue;
    const meta = ICONS_BY_SLUG[slug];
    if (!meta) continue;
    seen.add(slug);
    entries.push({
      slug: meta.slug,
      displayName: meta.displayName,
      license: meta.license,
      source: meta.source,
      rightsUrl: meta.rightsUrl,
      attributionText: formatAttribution(meta.displayName, meta.license, meta.source),
    });
  }

  return entries.sort((a, b) => a.slug.localeCompare(b.slug));
}
