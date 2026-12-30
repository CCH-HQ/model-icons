# Trademarks & Icon Licensing Notice

`@cch-hq/model-icons` is released under the [MIT License](./LICENSE).

## Brand & Trademark Ownership

All company names, product names, model family names, logos, and brand marks
included in or referenced by this package are the trademarks or registered
trademarks of their respective owners. Their inclusion in this library is
strictly for nominative identification of AI models, inference providers, and
developer tools, and does not imply endorsement, sponsorship, or affiliation
by any trademark holder.

## Vector Asset Provenance

Every SVG bundled inside `@cch-hq/model-icons` (`svg/**` and compiled bundles)
is generated deterministically from [`CCH-HQ/model-registry`](https://github.com/CCH-HQ/model-registry)
and verified permissive/MIT vector sources (including
[`@lobehub/icons-static-svg`](https://github.com/lobehub/lobe-icons), licensed
under MIT).

- Only assets marked `redistribution: "allowed"` with verifiable permissive
  licensing are bundled as SVGs.
- Proprietary or `linkOnly` marks tracked in `CCH-HQ/model-registry` are
  intentionally **not** bundled; calling `checkIconCompliance(ref)` reports
  their `linkOnly` status and upstream rights URL, and `<ModelIcon>` falls
  back cleanly to an accessible monogram badge.
- Use `checkIconCompliance()` and `collectIconAttributions()` from
  `@cch-hq/model-icons/core` to inspect per-icon license provenance and
  generate attribution notices for your application.

## Removal or Correction Requests

If you are a trademark or copyright owner and believe any bundled asset should
be updated, replaced, or removed, please open an issue in
[CCH-HQ/model-icons](https://github.com/CCH-HQ/model-icons/issues) or
[CCH-HQ/model-registry](https://github.com/CCH-HQ/model-registry/issues).
