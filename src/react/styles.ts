export const MODEL_ICONS_STYLE_ID = "cch-model-icons-styles";

export const MODEL_ICONS_CSS =
  `.cch-mi-root{display:inline-flex;align-items:center;justify-content:center;line-height:1;flex-shrink:0;vertical-align:middle}` +
  `.cch-mi-root>svg,.cch-mi-root>img,.cch-mi-slot>svg,.cch-mi-slot>img{display:block;width:100%;height:100%}` +
  `.cch-mi-slot{display:inline-flex;align-items:center;justify-content:center;width:100%;height:100%}` +
  `.cch-mi-light{display:inline-flex}.cch-mi-dark{display:none}` +
  `@media (prefers-color-scheme:dark){` +
  `:root:not(.light):not([data-theme="light"]) .cch-mi-light{display:none}` +
  `:root:not(.light):not([data-theme="light"]) .cch-mi-dark{display:inline-flex}}` +
  `.dark .cch-mi-light,[data-theme="dark"] .cch-mi-light{display:none}` +
  `.dark .cch-mi-dark,[data-theme="dark"] .cch-mi-dark{display:inline-flex}` +
  `.light .cch-mi-light,[data-theme="light"] .cch-mi-light{display:inline-flex}` +
  `.light .cch-mi-dark,[data-theme="light"] .cch-mi-dark{display:none}`;

let injected = false;

/**
 * Idempotently injects the tiny dual-mode auto-contrast stylesheet into `<head>`
 * on the client. Safe to call in SSR/Node environments (no-op when `document` is absent).
 */
export function ensureModelIconsStyles(): void {
  if (injected || typeof document === "undefined") return;
  if (document.querySelector(`style[data-cch-model-icons]`)) {
    injected = true;
    return;
  }
  const styleEl = document.createElement("style");
  styleEl.setAttribute("data-cch-model-icons", "");
  styleEl.id = MODEL_ICONS_STYLE_ID;
  styleEl.textContent = MODEL_ICONS_CSS;
  (document.head ?? document.documentElement).appendChild(styleEl);
  injected = true;
}
