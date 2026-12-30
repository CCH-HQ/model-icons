# @cch-hq/model-icons

> 基于 [`CCH-HQ/model-registry`](https://github.com/CCH-HQ/model-registry) 确定性构建的多变体 AI 模型、厂商、子品牌与编程客户端图标库。

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

[English](./README.md)

<p align="center">
  <img src="https://raw.githubusercontent.com/CCH-HQ/model-icons/main/assets/hero-orbit.gif" alt="@cch-hq/model-icons Orbit Showcase" width="720" />
</p>
<p align="center">
  <sub>交互式 <code>&lt;motion-orbit-cards&gt;</code> 与 <code>@cch-hq/model-icons</code> 轨道卡片演示：<a href="./demo/index.html"><code>demo/index.html</code></a>（支持拖拽惯性旋转、点击展开与 ←/→ 方向键控制）。</sub>
</p>

## 核心特性

- **282+ 精选图标 × 4 种净化 SVG 变体**（`color`、`mono`、`square-bg`、`circle-bg`，共 1,128 个 SVG）——严格 XML 白名单净化，全局唯一前缀 DOM ID（多图标同屏内联零渐变/裁切 ID 冲突）。
- **基于注册表的模型→厂商/子品牌匹配引擎（`@cch-hq/model-icons/core`）**——零 React 依赖的纯 TypeScript 引擎，内置 `CCH-HQ/model-registry` 全量 2,500+ 模型与 2,300+ 渠道绑定，自动剥离云平台与聚合路由前缀（Bedrock、Vertex、OpenRouter、Fireworks、Together、SiliconFlow、Cloudflare Workers AI、Azure 等）。
- **WCAG 2.1 明暗对比度自动适配**——预计算 `#FFFFFF` 与 `#09090B` 背景下的亮度对比度。对比度低于 `3.0:1` 的图标（或 `<img>` 模式下深色背景中的 `currentColor` 图标）会自动切换至 `square-bg` 或 `circle-bg`，零 SSR/SSG 闪烁（同时兼容 `prefers-color-scheme: dark` 与 Tailwind/HeroUI 的 `.dark` / `[data-theme="dark"]`）。
- **开箱即用的 React 与复合命名组件**——`<ModelIcon>`、`<VendorIcon>`、`<ModelAvatar>`、`<MonogramIcon>`，以及类似 `@lobehub/icons` 的复合组件（`<OpenAI />`、`<OpenAI.Color />`、`<OpenAI.Mono />`、`<OpenAI.SquareBg />`、`<OpenAI.CircleBg />`），并支持按单图标精准 Tree-shaking（`@cch-hq/model-icons/icons/openai`）。
- **合规与归属辅助工具**——内置 `checkIconCompliance()` 与 `collectIconAttributions()`，完整保留 MIT/宽松协议来源元数据。

## 安装

```bash
npm install @cch-hq/model-icons
# 或
bun add @cch-hq/model-icons
# 或
pnpm add @cch-hq/model-icons
```

如需在 SSR/SSG 场景实现零闪烁自动明暗切换，在应用入口引入样式文件即可：

```ts
import "@cch-hq/model-icons/styles.css";
```

## 快速上手

### 1. 通用 `<ModelIcon>`（自动对比度适配）

```tsx
import { ModelIcon, VendorIcon, ModelAvatar } from "@cch-hq/model-icons";

export function ModelRow() {
  return (
    <div className="flex items-center gap-2">
      {/* 自动识别子品牌图标（claude）并在明暗主题间无闪烁切换 */}
      <ModelIcon model="us.anthropic.claude-sonnet-4-5-20250929-v1:0" size={24} />

      {/* 低对比度图标自动降级为圆形/方形高对比度底板 */}
      <ModelIcon model="openrouter/qwen/qwen3-235b-a22b" size={24} lowContrastFallback="circle-bg" />

      {/* 关闭子品牌优先，显示所属母厂商图标 */}
      <ModelIcon model="gemini-2.5-pro" preferSubbrand={false} size={24} />

      {/* 静态 <img> 模式（零内联 SVG 体积） */}
      <ModelIcon model="openai/gpt-5.4" baseUrl="/static/model-icons" size={24} />

      {/* 厂商图标与头像徽章 */}
      <VendorIcon vendor="amazon-bedrock" size={24} />
      <ModelAvatar model="deepseek-r1" shape="circle" size={32} />
    </div>
  );
}
```

### 2. 命名复合组件与按需导入

```tsx
import { OpenAI, Claude, Gemini, DeepSeek } from "@cch-hq/model-icons";
// 按单图标引入，最小化打包体积：
import { Qwen } from "@cch-hq/model-icons/icons/qwen";

export function BrandShowcase() {
  return (
    <>
      <OpenAI size={24} />
      <OpenAI.Mono size={24} />
      <Claude.SquareBg size={32} />
      <Gemini.CircleBg size={32} />
      <DeepSeek.Color size={24} />
      <Qwen size={24} />
    </>
  );
}
```

### 3. 纯逻辑核心引擎（零 React 依赖）

```ts
import {
  matchVendorByModel,
  matchIconByModel,
  matchIconByVendor,
  resolveAdaptiveVariant,
  resolveAdaptivePair,
  renderMonogramSvg,
  checkIconCompliance,
  collectIconAttributions,
} from "@cch-hq/model-icons/core";

matchVendorByModel("us.anthropic.claude-sonnet-4-5-20250929-v1:0");
// => { vendorSlug: "anthropic", displayName: "Anthropic", iconSlug: "anthropic", ... }

matchIconByModel("gemini-2.5-flash-image");
// => { slug: "nanobanana", matchedBy: "subbrand", ... }

const hume = matchIconByVendor("hume")!;
resolveAdaptiveVariant(hume, { variant: "color", theme: "dark" });
// => "square-bg"

checkIconCompliance("openai");
collectIconAttributions(["openai", "claude", "gemini"]);
```

## 商标与开源协议

代码采用 [MIT License](./LICENSE)。所有品牌标识版权归其各自权利方所有，仅基于宽松协议来源用于模型与服务的指示性展示，详见 [TRADEMARKS.md](./TRADEMARKS.md)。
