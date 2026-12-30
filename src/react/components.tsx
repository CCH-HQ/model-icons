import { type CSSProperties, type FC, useEffect } from "react";
import {
  matchIconByModel,
  matchIconByVendor,
  renderMonogramSvg,
} from "../core/index.js";
import { SVG_DATA } from "../svg-data/index.js";
import type {
  IconMeta,
  ModelAvatarProps,
  ModelIconProps,
  MonogramIconProps,
  VendorIconProps,
} from "../types.js";
import { AdaptiveIconView } from "./create-icon.js";
import { ensureModelIconsStyles } from "./styles.js";

function toCssSize(size: number | string | undefined): string {
  if (size === undefined) return "24px";
  return typeof size === "number" ? `${size}px` : size;
}

/**
 * Standalone deterministic monogram fallback icon component with guaranteed WCAG AA contrast.
 */
export const MonogramIcon: FC<MonogramIconProps> = ({
  label,
  variant = "square-bg",
  size = 24,
  title,
  className,
  style,
  "aria-label": ariaLabelProp,
  "aria-hidden": ariaHiddenProp,
}) => {
  useEffect(() => {
    ensureModelIconsStyles();
  }, []);

  const cssSize = toCssSize(size);
  const resolvedAriaLabel = ariaLabelProp ?? title;
  const isDecorative =
    ariaHiddenProp === true ||
    ariaHiddenProp === "true" ||
    (!resolvedAriaLabel && ariaHiddenProp === undefined);

  const numericSize = typeof size === "number" ? size : 24;
  const svgHtml = renderMonogramSvg(label, { variant, size: numericSize });

  return (
    <span
      className={["cch-mi-root", className].filter(Boolean).join(" ")}
      style={{ width: cssSize, height: cssSize, ...style }}
      role={isDecorative ? undefined : "img"}
      aria-label={isDecorative ? undefined : resolvedAriaLabel}
      aria-hidden={isDecorative ? true : undefined}
      title={title}
      data-icon="monogram"
      data-variant={variant}
      // biome-ignore lint/security/noDangerouslySetInnerHtml: escaped deterministic SVG monogram
      dangerouslySetInnerHTML={{ __html: svgHtml }}
    />
  );
};
MonogramIcon.displayName = "MonogramIcon";

/**
 * Universal AI model / vendor / client icon component with registry-backed matching,
 * zero-flash WCAG automatic light/dark contrast adaptation, optional static `baseUrl`
 * `<img>` mode, and deterministic monogram fallback.
 */
export const ModelIcon: FC<ModelIconProps> = ({
  name,
  model,
  vendor,
  family,
  displayName,
  preferSubbrand = true,
  variant = "color",
  theme = "auto",
  lowContrastFallback = "square-bg",
  minContrast = 3.0,
  size = 24,
  baseUrl,
  fallback = "monogram",
  title,
  className,
  style,
  "aria-label": ariaLabel,
  "aria-hidden": ariaHidden,
}) => {
  let meta: IconMeta | null = null;

  if (name) {
    meta = matchIconByVendor(name)?.meta ?? null;
  }
  if (!meta && (model || family || displayName)) {
    meta =
      matchIconByModel(model ?? "", {
        vendor,
        family,
        displayName,
        preferSubbrand,
      })?.meta ?? null;
  }
  if (!meta && vendor) {
    meta = matchIconByVendor(vendor)?.meta ?? null;
  }

  if (meta) {
    const svgs = baseUrl ? undefined : SVG_DATA[meta.slug];
    return (
      <AdaptiveIconView
        meta={meta}
        svgs={svgs}
        variant={variant}
        theme={theme}
        lowContrastFallback={lowContrastFallback}
        minContrast={minContrast}
        size={size}
        baseUrl={baseUrl}
        title={title}
        className={className}
        style={style}
        aria-label={ariaLabel}
        aria-hidden={ariaHidden}
      />
    );
  }

  if (fallback === "none") {
    return null;
  }

  const label = displayName ?? name ?? vendor ?? model ?? family ?? "?";
  return (
    <MonogramIcon
      label={label}
      variant={variant}
      size={size}
      title={title}
      className={className}
      style={style}
      aria-label={ariaLabel}
      aria-hidden={ariaHidden}
    />
  );
};
ModelIcon.displayName = "ModelIcon";

/**
 * Convenience wrapper focused on vendor/provider/organization icon lookup.
 */
export const VendorIcon: FC<VendorIconProps> = ({
  vendor,
  fallback = "monogram",
  ...rest
}) => (
  <ModelIcon
    {...rest}
    vendor={vendor}
    preferSubbrand={false}
    fallback={fallback}
  />
);
VendorIcon.displayName = "VendorIcon";

/**
 * Convenience avatar badge wrapper defaulting to `square-bg` (or `circle-bg` when
 * `shape="circle"`) with a subtle adaptive border ring.
 */
export const ModelAvatar: FC<ModelAvatarProps> = ({
  shape = "square",
  bordered = true,
  size = 32,
  style,
  ...rest
}) => {
  const variant = shape === "circle" ? "circle-bg" : "square-bg";
  const borderRadius = shape === "circle" ? "9999px" : "20%";
  const avatarStyle: CSSProperties = bordered
    ? {
        borderRadius,
        boxShadow: "inset 0 0 0 1px rgba(128, 128, 128, 0.22)",
        overflow: "hidden",
        ...style,
      }
    : {
        borderRadius,
        overflow: "hidden",
        ...style,
      };

  return <ModelIcon {...rest} variant={variant} size={size} style={avatarStyle} />;
};
ModelAvatar.displayName = "ModelAvatar";
