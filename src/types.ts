import type { CSSProperties, FC } from "react";

export type IconVariant = "color" | "mono" | "square-bg" | "circle-bg";

export type IconCategory = "org" | "provider" | "subbrand" | "client";

export type IconTheme = "auto" | "light" | "dark";

export type ResolvedTheme = "light" | "dark";

export type LowContrastFallback = "square-bg" | "circle-bg" | "mono" | "none";

export type IconRenderMode = "inline" | "img";

export interface IconMeta {
  readonly slug: string;
  readonly componentName: string;
  readonly displayName: string;
  readonly category: IconCategory;
  readonly entityRefs: readonly string[];
  readonly aliases: readonly string[];
  readonly license: string;
  readonly redistribution: string;
  readonly origin: string;
  readonly source: string;
  readonly rightsUrl: string;
  readonly lightContrast: number | null;
  readonly darkContrast: number | null;
  readonly usesCurrentColor: boolean;
  readonly lowContrastLight: boolean;
  readonly lowContrastDark: boolean;
  readonly tileBackground: string;
  readonly tileForegroundHint: "light" | "dark";
}

export interface VendorInfo {
  readonly slug: string;
  readonly displayName: string;
  readonly orgRef?: string;
  readonly iconSlug: string | null;
  readonly aliases: readonly string[];
}

export interface ResolvedIcon {
  readonly slug: string;
  readonly meta: IconMeta;
  readonly matchedBy:
    | "slug"
    | "alias"
    | "entityRef"
    | "vendor"
    | "displayName"
    | "prefixFallback";
}

export type VendorMatchSource =
  | "registry-exact"
  | "cloudflare-namespace"
  | "vertex-publisher"
  | "org-prefix"
  | "keyword-rule"
  | "bedrock-dot-prefix"
  | "dash-prefix"
  | "brand-token"
  | "vendor-hint";

export interface VendorMatch {
  readonly vendorSlug: string;
  readonly canonicalVendor: string;
  readonly orgRef?: string;
  readonly displayName: string;
  readonly iconSlug: string | null;
  readonly familySlug?: string;
  readonly matchedBy: VendorMatchSource;
  readonly confidence: "high" | "medium" | "low";
}

export interface ResolvedModelIcon {
  readonly slug: string;
  readonly meta: IconMeta;
  readonly vendor: VendorMatch | null;
  readonly isSubbrand: boolean;
  readonly matchedBy: "subbrand-rule" | "family-hint" | "vendor-icon" | "direct-icon";
}

export interface MatchVendorOptions {
  /** Optional fallback vendor hint if model name alone cannot be classified. */
  vendor?: string;
  /** Optional family hint (e.g. "google/gemini" or "anthropic/claude"). */
  family?: string;
}

export interface MatchIconOptions {
  /** Filter matching to a specific category when disambiguating. */
  category?: IconCategory;
}

export interface MatchModelIconOptions {
  /** Optional vendor hint (e.g. "anthropic", "google", "openai"). */
  vendor?: string;
  /** Optional model family hint (e.g. "google/gemini", "claude"). */
  family?: string;
  /** Optional human-readable model display name used as secondary matching signal. */
  displayName?: string;
  /** Prefer dedicated model sub-brand icons (e.g. Claude, Gemini, Qwen, Grok) over parent org icons. Default: true. */
  preferSubbrand?: boolean;
}

export interface AdaptiveVariantOptions {
  /** Requested base variant. Default: "color". */
  variant?: IconVariant;
  /** Target surface theme. Default: "light". */
  theme?: ResolvedTheme;
  /** Fallback variant when legibility is below `minContrast`. Default: "square-bg". */
  lowContrastFallback?: LowContrastFallback;
  /** Minimum WCAG 2.1 graphical contrast ratio. Default: 3.0. */
  minContrast?: number;
  /** Rendering mode ("inline" SVG inherits CSS currentColor; "img" does not). Default: "inline". */
  renderMode?: IconRenderMode;
}

export interface AdaptiveVariantPair {
  readonly light: IconVariant;
  readonly dark: IconVariant;
  readonly needsAdaptiveSwitch: boolean;
}

export interface MonogramOptions {
  variant?: IconVariant;
  size?: number;
}

export interface IconComplianceReport {
  readonly query: string;
  readonly found: boolean;
  readonly slug: string | null;
  readonly displayName: string | null;
  readonly allowed: boolean;
  readonly redistribution: string;
  readonly license: string | null;
  readonly rightsUrl: string | null;
  readonly origin: string | null;
  readonly source: string | null;
  readonly attributionRequired: boolean;
  readonly attributionText: string | null;
  readonly trademarkNotice: string;
}

export interface IconAttributionEntry {
  readonly slug: string;
  readonly displayName: string;
  readonly license: string;
  readonly source: string;
  readonly rightsUrl: string;
  readonly attributionText: string;
}

export interface BaseIconVisualProps {
  /** Visual variant. Default: "color". */
  variant?: IconVariant;
  /** Theme adaptation mode ("auto" uses CSS dual-mode with zero hydration flash). Default: "auto". */
  theme?: IconTheme;
  /** Variant used automatically when contrast on the active theme is below `minContrast`. Default: "square-bg". */
  lowContrastFallback?: LowContrastFallback;
  /** Minimum WCAG 2.1 graphical contrast ratio threshold. Default: 3.0. */
  minContrast?: number;
  /** Icon width & height in px or CSS length. Default: 24. */
  size?: number | string;
  /** Optional static SVG base URL (renders `<img>` referencing `${baseUrl}/${variant}/${slug}.svg`). */
  baseUrl?: string;
  /** Accessible title; also sets `aria-label` when provided. */
  title?: string;
  className?: string;
  style?: CSSProperties;
  "aria-label"?: string;
  "aria-hidden"?: boolean | "true" | "false";
}

export interface ModelIconProps extends BaseIconVisualProps {
  /** Explicit icon slug, alias, or entity ref (takes priority over model/vendor). */
  name?: string;
  /** Model ID or callId (e.g. "claude-sonnet-4-5", "us.anthropic.claude-3-5-sonnet-v2:0"). */
  model?: string;
  /** Vendor or provider slug/name (e.g. "anthropic", "openai", "bedrock"). */
  vendor?: string;
  /** Optional model family slug/ref (e.g. "google/gemini", "claude"). */
  family?: string;
  /** Optional model display name for fallback matching & monogram label. */
  displayName?: string;
  /** Prefer sub-brand icons when resolving by `model`. Default: true. */
  preferSubbrand?: boolean;
  /** Fallback when no matching icon exists. Default: "monogram". */
  fallback?: "monogram" | "none";
}

export interface VendorIconProps extends BaseIconVisualProps {
  /** Vendor, org, or provider slug/alias/ref. */
  vendor: string;
  /** Fallback when no matching icon exists. Default: "monogram". */
  fallback?: "monogram" | "none";
}

export interface ModelAvatarProps extends Omit<ModelIconProps, "variant"> {
  /** Avatar shape ("square" -> square-bg, "circle" -> circle-bg). Default: "square". */
  shape?: "square" | "circle";
  /** Render subtle border ring around avatar. Default: true. */
  bordered?: boolean;
}

export interface MonogramIconProps {
  label: string;
  variant?: IconVariant;
  size?: number | string;
  title?: string;
  className?: string;
  style?: CSSProperties;
  "aria-label"?: string;
  "aria-hidden"?: boolean | "true" | "false";
}

export interface NamedIconProps extends BaseIconVisualProps {}

export interface CompoundIconComponent extends FC<NamedIconProps> {
  readonly iconMeta: IconMeta;
  readonly Color: FC<Omit<NamedIconProps, "variant">>;
  readonly Mono: FC<Omit<NamedIconProps, "variant">>;
  readonly SquareBg: FC<Omit<NamedIconProps, "variant">>;
  readonly CircleBg: FC<Omit<NamedIconProps, "variant">>;
}
