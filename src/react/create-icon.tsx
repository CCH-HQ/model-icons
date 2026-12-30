import { type CSSProperties, type FC, useEffect } from "react";
import { resolveAdaptivePair, resolveAdaptiveVariant } from "../core/contrast.js";
import type {
  BaseIconVisualProps,
  CompoundIconComponent,
  IconMeta,
  IconVariant,
  NamedIconProps,
} from "../types.js";
import { ensureModelIconsStyles } from "./styles.js";

function toCssSize(size: number | string | undefined): string {
  if (size === undefined) return "24px";
  return typeof size === "number" ? `${size}px` : size;
}

function joinClasses(...parts: Array<string | undefined | false>): string {
  return parts.filter(Boolean).join(" ");
}

function buildImgUrl(baseUrl: string, variant: IconVariant, slug: string): string {
  const cleanBase = baseUrl.replace(/\/+$/, "");
  return `${cleanBase}/${variant}/${slug}.svg`;
}

export interface AdaptiveIconRenderInput extends BaseIconVisualProps {
  meta: IconMeta;
  svgs?: Readonly<Record<IconVariant, string>>;
}

export const AdaptiveIconView: FC<AdaptiveIconRenderInput> = ({
  meta,
  svgs,
  variant = "color",
  theme = "auto",
  lowContrastFallback = "square-bg",
  minContrast = 3.0,
  size = 24,
  baseUrl,
  title,
  className,
  style,
  "aria-label": ariaLabelProp,
  "aria-hidden": ariaHiddenProp,
}) => {
  useEffect(() => {
    ensureModelIconsStyles();
  }, []);

  const renderMode = baseUrl ? "img" : "inline";
  const cssSize = toCssSize(size);
  const resolvedAriaLabel = ariaLabelProp ?? title;
  const isDecorative =
    ariaHiddenProp === true ||
    ariaHiddenProp === "true" ||
    (!resolvedAriaLabel && ariaHiddenProp === undefined);

  const rootStyle: CSSProperties = {
    width: cssSize,
    height: cssSize,
    ...style,
  };

  const renderSlot = (activeVariant: IconVariant, slotClass?: string) => {
    if (baseUrl) {
      const img = (
        <img
          src={buildImgUrl(baseUrl, activeVariant, meta.slug)}
          alt={isDecorative ? "" : (resolvedAriaLabel ?? meta.displayName)}
          width={typeof size === "number" ? size : undefined}
          height={typeof size === "number" ? size : undefined}
          decoding="async"
          loading="lazy"
          aria-hidden={slotClass ? true : undefined}
        />
      );
      if (slotClass) {
        return (
          <span className={joinClasses("cch-mi-slot", slotClass)} aria-hidden="true">
            {img}
          </span>
        );
      }
      return img;
    }

    const svgHtml = svgs?.[activeVariant] ?? "";
    if (slotClass) {
      return (
        <span
          className={joinClasses("cch-mi-slot", slotClass)}
          aria-hidden="true"
          // SVGs are statically sanitized at build time via model-registry/tools/icons/sanitize.ts
          // biome-ignore lint/security/noDangerouslySetInnerHtml: build-time sanitized SVG
          dangerouslySetInnerHTML={{ __html: svgHtml }}
        />
      );
    }
    return svgHtml;
  };

  if (theme === "auto") {
    const pair = resolveAdaptivePair(meta, {
      variant,
      lowContrastFallback,
      minContrast,
      renderMode,
    });

    if (pair.needsAdaptiveSwitch) {
      return (
        <span
          className={joinClasses("cch-mi-root", className)}
          style={rootStyle}
          role={isDecorative ? undefined : "img"}
          aria-label={isDecorative ? undefined : resolvedAriaLabel}
          aria-hidden={isDecorative ? true : undefined}
          title={title}
          data-icon={meta.slug}
          data-variant-light={pair.light}
          data-variant-dark={pair.dark}
        >
          {renderSlot(pair.light, "cch-mi-light")}
          {renderSlot(pair.dark, "cch-mi-dark")}
        </span>
      );
    }

    const singleVariant = pair.light;
    if (baseUrl) {
      return (
        <span
          className={joinClasses("cch-mi-root", className)}
          style={rootStyle}
          role={isDecorative ? undefined : "img"}
          aria-label={isDecorative ? undefined : resolvedAriaLabel}
          aria-hidden={isDecorative ? true : undefined}
          title={title}
          data-icon={meta.slug}
          data-variant={singleVariant}
        >
          {renderSlot(singleVariant)}
        </span>
      );
    }

    return (
      <span
        className={joinClasses("cch-mi-root", className)}
        style={rootStyle}
        role={isDecorative ? undefined : "img"}
        aria-label={isDecorative ? undefined : resolvedAriaLabel}
        aria-hidden={isDecorative ? true : undefined}
        title={title}
        data-icon={meta.slug}
        data-variant={singleVariant}
        // biome-ignore lint/security/noDangerouslySetInnerHtml: build-time sanitized SVG
        dangerouslySetInnerHTML={{ __html: svgs?.[singleVariant] ?? "" }}
      />
    );
  }

  const singleVariant = resolveAdaptiveVariant(meta, {
    variant,
    theme,
    lowContrastFallback,
    minContrast,
    renderMode,
  });

  if (baseUrl) {
    return (
      <span
        className={joinClasses("cch-mi-root", className)}
        style={rootStyle}
        role={isDecorative ? undefined : "img"}
        aria-label={isDecorative ? undefined : resolvedAriaLabel}
        aria-hidden={isDecorative ? true : undefined}
        title={title}
        data-icon={meta.slug}
        data-variant={singleVariant}
      >
        {renderSlot(singleVariant)}
      </span>
    );
  }

  return (
    <span
      className={joinClasses("cch-mi-root", className)}
      style={rootStyle}
      role={isDecorative ? undefined : "img"}
      aria-label={isDecorative ? undefined : resolvedAriaLabel}
      aria-hidden={isDecorative ? true : undefined}
      title={title}
      data-icon={meta.slug}
      data-variant={singleVariant}
      // biome-ignore lint/security/noDangerouslySetInnerHtml: build-time sanitized SVG
      dangerouslySetInnerHTML={{ __html: svgs?.[singleVariant] ?? "" }}
    />
  );
};

/**
 * Factory creating a tree-shakeable compound icon component (`<OpenAI />`,
 * `<OpenAI.Color />`, `<OpenAI.Mono />`, `<OpenAI.SquareBg />`, `<OpenAI.CircleBg />`).
 */
export function createCompoundIcon(
  meta: IconMeta,
  svgs: Readonly<Record<IconVariant, string>>,
): CompoundIconComponent {
  const Root: FC<NamedIconProps> = (props) => (
    <AdaptiveIconView {...props} meta={meta} svgs={svgs} />
  );
  Root.displayName = meta.componentName;

  const Color: FC<Omit<NamedIconProps, "variant">> = (props) => (
    <AdaptiveIconView {...props} variant="color" meta={meta} svgs={svgs} />
  );
  Color.displayName = `${meta.componentName}.Color`;

  const Mono: FC<Omit<NamedIconProps, "variant">> = (props) => (
    <AdaptiveIconView {...props} variant="mono" meta={meta} svgs={svgs} />
  );
  Mono.displayName = `${meta.componentName}.Mono`;

  const SquareBg: FC<Omit<NamedIconProps, "variant">> = (props) => (
    <AdaptiveIconView {...props} variant="square-bg" meta={meta} svgs={svgs} />
  );
  SquareBg.displayName = `${meta.componentName}.SquareBg`;

  const CircleBg: FC<Omit<NamedIconProps, "variant">> = (props) => (
    <AdaptiveIconView {...props} variant="circle-bg" meta={meta} svgs={svgs} />
  );
  CircleBg.displayName = `${meta.componentName}.CircleBg`;

  return Object.assign(Root, {
    iconMeta: meta,
    Color,
    Mono,
    SquareBg,
    CircleBg,
  });
}
