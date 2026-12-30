import { describe, expect, it } from "bun:test";
import {
  listIcons,
  listVendors,
  matchIconByModel,
  matchIconByVendor,
  matchVendorByModel,
} from "../src/core/index.js";

describe("matchVendorByModel — 60+ real-world models & router wrappers", () => {
  const cases: Array<[string, string]> = [
    // OpenAI
    ["gpt-4o", "openai"],
    ["gpt-5.4", "openai"],
    ["gpt-ada", "openai"],
    ["o1-mini", "openai"],
    ["o3-pro", "openai"],
    ["o4-mini", "openai"],
    ["text-embedding-3-large", "openai"],
    ["whisper-1", "openai"],
    ["dall-e-3", "openai"],
    ["sora-2", "openai"],
    ["openai/gpt-4.1-mini", "openai"],
    ["openrouter/openai/gpt-5:thinking", "openai"],
    ["azure/gpt-4o", "openai"],
    // Anthropic
    ["claude-sonnet-4-5-20250929", "anthropic"],
    ["claude-opus-4-6", "anthropic"],
    ["us.anthropic.claude-sonnet-4-5-20250929-v1:0", "anthropic"],
    ["eu.anthropic.claude-3-7-sonnet-20250219-v1:0", "anthropic"],
    ["publishers/anthropic/models/claude-sonnet-4@20250514", "anthropic"],
    ["openrouter/anthropic/claude-opus-4-6:extended", "anthropic"],
    // Google
    ["gemini-2.5-pro", "google"],
    ["gemini-2.5-flash-image", "google"],
    ["nano-banana", "google"],
    ["gemma-3-27b-it", "google"],
    ["publishers/google/models/gemini-2.5-flash", "google"],
    ["imagen-3.0-generate-002", "google"],
    ["veo-3.0-generate-preview", "google"],
    // DeepSeek (including distillations)
    ["deepseek-chat", "deepseek"],
    ["deepseek-reasoner", "deepseek"],
    ["deepseek-ai/DeepSeek-R1", "deepseek"],
    ["Pro/deepseek-ai/DeepSeek-R1", "deepseek"],
    ["accounts/fireworks/models/deepseek-r1", "deepseek"],
    ["deepseek-r1-distill-qwen-32b", "deepseek"],
    ["deepseek-r1-distill-llama-70b", "deepseek"],
    // Qwen / Alibaba
    ["qwen-max", "alibaba"],
    ["qwen3-235b-a22b", "alibaba"],
    ["qwq-32b", "alibaba"],
    ["qvq-72b-preview", "alibaba"],
    ["Free/Qwen/Qwen3-8B", "alibaba"],
    ["wan2.1-t2v-14b", "alibaba"],
    // ByteDance
    ["doubao-1.5-pro-32k", "bytedance"],
    ["seedream-3.0", "bytedance"],
    ["seedance-1-0-pro", "bytedance"],
    ["seedworld-1-0-preview", "bytedance"],
    ["bytedance-seed/seed-1.6", "bytedance"],
    // Moonshot / Kimi
    ["kimi-k2-0711-preview", "moonshot"],
    ["moonshot-v1-128k", "moonshot"],
    ["moonshotai/Kimi-K2-Instruct", "moonshot"],
    // Zhipu / GLM
    ["glm-4.5", "zhipu"],
    ["glm-4.5v", "zhipu"],
    ["cogview-4", "zhipu"],
    ["cogvideox-2", "zhipu"],
    ["codegeex-4", "zhipu"],
    ["zai-org/GLM-4.5", "zhipu"],
    // MiniMax
    ["minimax-m1", "minimax"],
    ["abab6.5s-chat", "minimax"],
    ["hailuo-02", "minimax"],
    // Baidu & Tencent
    ["ernie-4.5-turbo-128k", "baidu"],
    ["baidu/musesteamer-2.0", "baidu"],
    ["hunyuan-turbos-latest", "tencent"],
    ["hy4.1-flash", "tencent"],
    ["hy3-pro", "tencent"],
    ["hy-mt2-7b", "tencent"],
    // xAI, Mistral, Meta, Nvidia, Cohere, Perplexity, BFL
    ["grok-4", "xai"],
    ["x-ai/grok-3-mini", "xai"],
    ["mistral-large-latest", "mistral"],
    ["codestral-latest", "mistral"],
    ["pixtral-large-latest", "mistral"],
    ["meta-llama/Llama-3.3-70B-Instruct", "meta"],
    ["apac.meta.llama3-3-70b-instruct-v1:0", "meta"],
    ["@cf/facebook/bart-large-cnn", "meta"],
    ["@cf/meta/llama-3.3-70b-instruct-fp8-fast", "meta"],
    ["meta/muse", "meta"],
    ["muse-spark-1", "meta"],
    ["nvidia/llama-3.1-nemotron-70b-instruct", "nvidia"],
    ["nemotron-llama-70b", "nvidia"],
    ["command-a-03-2025", "cohere"],
    ["c4ai-aya-expanse-32b", "cohere"],
    ["sonar-pro", "perplexity"],
    ["flux-1.1-pro", "bfl"],
    ["black-forest-labs/FLUX.1-dev", "bfl"],
    // Amazon vs Deepgram Nova disambiguation
    ["nova-pro", "amazon"],
    ["nova-2-lite", "amazon"],
    ["eu.amazon.nova-premier-v1:0", "amazon"],
    ["nova-3", "deepgram"],
    ["deepgram/nova-3", "deepgram"],
    ["nova-2-general", "deepgram"],
    // Additional labs & critical edge cases
    ["jev-1.16.0", "typesafe"],
    ["eu-jeff-1.0.0", "eu-jev"],
    ["pareto-26.10", "unbiased"],
    ["taichu_llm", "taichu"],
    ["sonic-2", "cartesia"],
    ["marengo-embed-2.7", "twelvelabs"],
    ["arrow-1", "quiverai"],
    ["mai-transcribe-2", "microsoft"],
    ["phi-4", "microsoft"],
    ["step-2-16k", "stepfun"],
    ["spark-max", "iflytek"],
    ["kling-v2-master", "kling"],
    ["ling-lite", "inclusionai"],
    ["yi-lightning", "01-ai"],
    ["mercury-coder", "inception"],
    ["lfm-2.5-1.2b-instruct", "liquid"],
    ["granite-3.3-8b-instruct", "ibm"],
    ["solar-pro2", "upstage"],
    ["trinity-mini", "arcee"],
    ["mimo-v2-flash", "xiaomi"],
    ["longcat-flash-chat", "meituan"],
    ["midjourney-v7", "midjourney"],
    ["suno-v4", "suno"],
  ];

  for (const [modelId, expectedVendor] of cases) {
    it(`resolves "${modelId}" -> "${expectedVendor}"`, () => {
      const match = matchVendorByModel(modelId);
      expect(match).not.toBeNull();
      expect(match?.vendorSlug).toBe(expectedVendor);
    });
  }

  it("rejects false-positive boundary collisions", () => {
    expect(matchVendorByModel("orcacyber-hy4-flash")).toBeNull();
    expect(matchVendorByModel("steelskull/L3.3-Cu-Mai-R1-70b")).toBeNull();
    expect(matchVendorByModel("")).toBeNull();
    expect(matchVendorByModel("   ")).toBeNull();
  });
});

describe("matchIconByModel — sub-brand precedence & vendor gating", () => {
  const subbrandCases: Array<[string, string, string]> = [
    ["claude-sonnet-4-5", "claude", "anthropic"],
    ["gemini-2.5-pro", "gemini", "google"],
    ["gemini-2.5-flash-image", "nanobanana", "google"],
    ["nano-banana", "nanobanana", "google"],
    ["gemma-3-27b-it", "gemma", "google"],
    ["grok-4", "grok", "xai"],
    ["doubao-1.5-pro", "doubao", "bytedance"],
    ["seedream-3.0", "jimeng", "bytedance"],
    ["seedance-1-pro", "jimeng", "bytedance"],
    ["sora-2", "sora", "openai"],
    ["kimi-k2-instruct", "kimi", "moonshot"],
    ["hailuo-02", "hailuo", "minimax"],
    ["ernie-4.5-turbo", "wenxin", "baidu"],
    ["cogview-4", "cogview", "zhipu"],
    ["cogvideox-2", "cogvideo", "zhipu"],
    ["codegeex-4", "codegeex", "zhipu"],
    ["hunyuan-turbos", "hunyuan", "tencent"],
    ["hy4.1-flash", "hunyuan", "tencent"],
    ["qwen3-235b-a22b", "qwen", "alibaba"],
    ["meta-llama/Llama-3.3-70B-Instruct", "llama", "meta"],
    ["meta/muse", "muse", "meta"],
    ["flux-1.1-pro", "flux", "bfl"],
    ["spark-max", "spark", "iflytek"],
    ["ling-lite", "ling", "inclusionai"],
    ["kling-v2-master", "kling", "kling"],
    ["nova-pro", "nova", "amazon"],
    ["nova-3", "deepgram", "deepgram"],
    // Distillation must NOT be hijacked by student sub-brand!
    ["deepseek-r1-distill-qwen-32b", "deepseek", "deepseek"],
    ["nemotron-llama-70b", "nvidia", "nvidia"],
    // Baidu musesteamer must NOT resolve to Meta Muse!
    ["baidu/musesteamer-2.0", "baidu", "baidu"],
    // Special aliases
    ["eu-jeff-1.0.0", "typesafe", "eu-jev"],
    ["pareto-26.10", "unionalpha", "unbiased"],
    ["taichu_llm", "aimass", "taichu"],
  ];

  for (const [modelId, expectedIcon, expectedVendor] of subbrandCases) {
    it(`resolves model "${modelId}" -> icon "${expectedIcon}" (vendor "${expectedVendor}")`, () => {
      const res = matchIconByModel(modelId);
      expect(res).not.toBeNull();
      expect(res?.slug).toBe(expectedIcon);
      expect(res?.vendor?.vendorSlug).toBe(expectedVendor);
    });
  }

  it("supports preferSubbrand: false to return parent org icons", () => {
    expect(matchIconByModel("claude-sonnet-4-5", { preferSubbrand: false })?.slug).toBe(
      "anthropic",
    );
    expect(matchIconByModel("gemini-2.5-pro", { preferSubbrand: false })?.slug).toBe(
      "google",
    );
    expect(matchIconByModel("grok-4", { preferSubbrand: false })?.slug).toBe("xai");
    expect(matchIconByModel("doubao-1.5-pro", { preferSubbrand: false })?.slug).toBe(
      "bytedance",
    );
  });
});

describe("matchIconByVendor — aliases, entity refs & CCHP clients", () => {
  const aliasCases: Array<[string, string]> = [
    ["moonshotai", "moonshot"],
    ["zhipuai", "zhipu"],
    ["mistralai", "mistral"],
    ["x-ai", "xai"],
    ["meta-llama", "meta"],
    ["black-forest-labs", "bfl"],
    ["bytedance-seed", "bytedance"],
    ["amazon-bedrock", "bedrock"],
    ["google-vertex", "vertexai"],
    ["vertex", "vertexai"],
    ["siliconcloud", "siliconflow"],
    ["01-ai", "01-ai"],
    ["zeroone", "01-ai"],
    ["allenai", "allenai"],
    ["ai2", "allenai"],
    ["302ai", "ai302"],
    ["360", "ai360"],
    ["xiaomi", "xiaomi"],
    ["xiaomimimo", "xiaomi"],
    ["typesafeai", "typesafe"],
    ["org:openai/openai", "openai"],
    ["provider:amazon/bedrock", "bedrock"],
    ["family:anthropic/claude", "claude"],
    // Longest-prefix vendor fallback
    ["alibaba-coding-plan-cn", "alibaba"],
    ["kimi-for-coding", "kimi"],
    // All 11 CCHP client icons
    ["cherrystudio", "cherrystudio"],
    ["claudecode", "claudecode"],
    ["cline", "cline"],
    ["codex", "codex"],
    ["hermesagent", "hermesagent"],
    ["kilocode", "kilocode"],
    ["openclaw", "openclaw"],
    ["opencode", "opencode"],
    ["pi", "pi"],
    ["roocode", "roocode"],
    ["sillytavern", "sillytavern"],
  ];

  for (const [input, expectedSlug] of aliasCases) {
    it(`resolves vendor/client "${input}" -> "${expectedSlug}"`, () => {
      const res = matchIconByVendor(input);
      expect(res).not.toBeNull();
      expect(res?.slug).toBe(expectedSlug);
    });
  }

  it("lists icons by category and lists vendors", () => {
    const all = listIcons();
    expect(all.length).toBeGreaterThanOrEqual(270);
    expect(listIcons({ category: "org" }).length).toBeGreaterThan(120);
    expect(listIcons({ category: "provider" }).length).toBeGreaterThan(50);
    expect(listIcons({ category: "subbrand" }).length).toBeGreaterThan(25);
    expect(listIcons({ category: "client" }).length).toBeGreaterThan(20);
    expect(listVendors().length).toBeGreaterThan(300);
  });
});
