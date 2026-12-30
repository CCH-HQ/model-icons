export {
  checkIconCompliance,
  collectIconAttributions,
  DEFAULT_TRADEMARK_NOTICE,
} from "./compliance.js";
export { resolveAdaptivePair, resolveAdaptiveVariant } from "./contrast.js";
export {
  getIconMeta,
  listIcons,
  listVendors,
  matchIconByModel,
  matchIconByVendor,
  matchVendorByModel,
} from "./match.js";
export {
  extractMonogramInitials,
  pickMonogramColor,
  renderMonogramSvg,
} from "./monogram.js";
export type {
  AdaptiveVariantOptions,
  AdaptiveVariantPair,
  IconAttributionEntry,
  IconCategory,
  IconComplianceReport,
  IconMeta,
  IconRenderMode,
  IconTheme,
  IconVariant,
  LowContrastFallback,
  MatchIconOptions,
  MatchModelIconOptions,
  MatchVendorOptions,
  MonogramOptions,
  ResolvedIcon,
  ResolvedModelIcon,
  ResolvedTheme,
  VendorInfo,
  VendorMatch,
  VendorMatchSource,
} from "../types.js";
