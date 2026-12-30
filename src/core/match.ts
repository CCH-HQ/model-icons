import {
  ICON_ALIASES,
  ICON_SLUGS,
  ICONS_BY_SLUG,
  REGISTRY_EXACT_MODELS,
  VENDOR_ALIASES,
  VENDORS_BY_SLUG,
} from "../generated/catalog-data.js";
import type {
  IconCategory,
  IconMeta,
  MatchIconOptions,
  MatchModelIconOptions,
  MatchVendorOptions,
  ResolvedIcon,
  ResolvedModelIcon,
  VendorInfo,
  VendorMatch,
  VendorMatchSource,
} from "../types.js";

/**
 * Known hosting, gateway, cloud, and reseller prefixes that wrap upstream model IDs
 * (e.g. `openrouter/anthropic/claude-opus-4-6`, `Pro/deepseek-ai/DeepSeek-R1`).
 * Never treated as the model creator when extracting `org/model` namespaces.
 */
const HOST_PREFIXES: ReadonlySet<string> = new Set([
  "pro",
  "free",
  "lora",
  "ppio",
  "sophnet",
  "together",
  "togetherai",
  "together-ai",
  "togethercomputer",
  "fireworks",
  "fireworks-ai",
  "openrouter",
  "deepinfra",
  "deepinfra-batch",
  "novita",
  "novita-ai",
  "siliconflow",
  "siliconflow-cn",
  "siliconcloud",
  "302ai",
  "aihubmix",
  "unsloth",
  "bartowski",
  "thebloke",
  "huggingface",
  "hf",
  "modelscope",
  "replicate",
  "nebius",
  "hyperbolic",
  "featherless",
  "parasail",
  "gmicloud",
  "kluster",
  "lambda",
  "cloudflare",
  "cloudflare-workers-ai",
  "cloudflare-ai-gateway",
  "workers-ai",
  "vercel",
  "portkey",
  "requesty",
  "nscale",
  "inference-net",
  "inference.net",
  "venice",
  "kenari",
  "qiniu",
  "qiniu-ai",
  "opencode",
  "opencode-go",
  "opencode-zen",
  "coding",
  "trustedrouter",
  "kilo",
  "kilo-auto",
  "nano-gpt",
  "nanogpt",
  "nano",
  "llmgateway",
  "tokenrouter",
  "orcarouter",
  "kiosapi",
  "fastrouter",
  "zenmux",
  "poe",
  "edenai",
  "merge-gateway",
  "crossmodel",
  "impossibl",
  "jiekou",
  "ofox",
  "cline-pass",
  "api-airforce",
  "empiriolabs",
  "llmtr",
  "tetrate",
  "abacus",
  "chutes",
  "cortecs",
  "io-net",
  "baseten",
  "wafer",
  "scaleway",
  "ovhcloud",
  "cerebras",
  "sambanova",
  "groq",
  "azure",
  "azure-openai",
  "azure-ai",
  "azure-zdr",
  "azure-ai-foundry",
  "microsoft-foundry",
  "aws",
  "bedrock",
  "amazon-bedrock",
  "aws-bedrock",
  "aws-bedrock-mantle",
  "aws-mantle",
  "vertex",
  "vertex_ai",
  "vertex-ai",
  "vertexai",
  "vertexai-zdr",
  "vertex-openai",
  "google-vertex",
  "gcp",
  "cf",
  "alicloud",
  "aliyun",
  "bailian",
  "qianfan",
  "volcengine",
  "databricks",
  "tee",
  "fal",
  "fal-ai",
  "github",
  "ollama",
  "vllm",
  "lmstudio",
  "litellm",
  "newapi",
  "oneapi",
  "cometapi",
  "burncloud",
  "infinigence",
  "scx-ai",
  "scx-ai-gp",
  "scx",
  "canopywave",
  "greenpt",
  "pioneer",
  "tensorx",
  "gonka24",
  "embercloud",
  "anthropic-batch",
  "consensusprotocol",
  "runware",
  "routers",
  "stealth",
  "flexai",
  "pa",
  "doubleword",
  "lyceum",
  "sference",
  "route",
  "lightning-ai",
  "subconscious",
  "inceptron",
  "publicai",
  "prodia",
  "poetools",
  "auto",
  "lowrouter",
  "nextbit",
  "aki",
  "aki-io",
  "ionos",
  "berget",
  "infomaniak",
  "arkanecloud",
  "umans",
  "umans-ai",
  "umans-ai-coding-plan",
  "opper",
  "aigateway",
  "unorouter",
  "nararouter",
  "bazaarlink",
  "obscurify-ai",
  "nous-portal",
  "electronhub",
  "infer",
  "inferact",
  "abliteratedllm",
  "refuseless",
  "uncensuredai",
  "kosmik",
  "nokeep",
  "unrestricted",
  "infercom",
  "creekside",
  "engy",
  "heabsy",
  "marscompute",
  "phala",
]);

/**
 * Task segments occasionally appended by inference gateways (e.g. `foo/bar/text-to-image`).
 */
const TASK_SEGMENTS: ReadonlySet<string> = new Set([
  "text-to-image",
  "image-to-image",
  "text-to-video",
  "image-to-video",
  "video-to-video",
  "text-to-speech",
  "speech-to-text",
  "text-to-audio",
  "audio-to-text",
  "text-to-3d",
  "image-to-3d",
  "edit",
  "inpaint",
  "upscale",
]);

/**
 * Ordered high-precision model keyword rules (first match wins).
 * Specific / publisher / distillation rules MUST precede base-model rules
 * (e.g., `deepseek-r1-distill-qwen` -> `deepseek`, `nemotron-llama` -> `nvidia`).
 */
const KEYWORD_VENDOR_RULES: ReadonlyArray<readonly [RegExp, string]> = [
  [/xiaomimimo|xiaomi|\bmimo\b/, "xiaomi"],
  [/cogito/, "deepcogito"],
  [/nous-hermes|deephermes|\bhermes-\d/, "nousresearch"],
  [/openhermes/, "teknium"],
  [/(?:^|\/)dolphin-/, "cognitivecomputations"],
  [/deepseek/, "deepseek"],
  [/doubao|seedance|seedream|seededit|seedworld|seed-oss|\bseed-\d|ui-tars|bytedance|volcengine/, "bytedance"],
  [/nemotron|\bnvidia\b/, "nvidia"],
  [/\bphi-?\d|wizardlm|\borca-2|(?:^|\/)mai-(?:ds|voice|transcribe|image|thinking|\d)|azure-tts/, "microsoft"],
  [/internvl/, "internlm"],
  [/apertus/, "swiss-ai"],
  [/\bjais\b|\bjais-/, "g42"],
  [/\bagnes-/, "agnes-ai"],
  // Amazon Nova requires tier/modality suffix; bare `nova-3` / `nova-2` is Deepgram ASR
  [/\bnova-(\d+-)?(lite|micro|pro|premier|canvas|reel|sonic|omni)|\btitan-(text|embed|image)/, "amazon"],
  [/(?:^|\/)nova-[23](?:$|-(?:general|medical|meeting|phonecall|finance|conversationalai|voicemail|video|drivethru|automotive|atc|ea|multilingual))/, "deepgram"],
  [/\byi-\d|\byi-(lightning|vision|large|medium|coder|spark)|\b01-?ai|yi1\.5/, "01-ai"],
  [/sparkdesk|iflytek|spark-(max|lite|pro|ultra|x1)|\bspark4/, "iflytek"],
  [/360gpt|360zhinao/, "ai360"],
  [/kimi|moonshot/, "moonshot"],
  [/ernie|wenxin|qianfan|musesteamer|(?:^|\/)irag-/, "baidu"],
  [
    /hunyuan|(?:^|\/)hy(?:[34](?:\.\d+)?|-\d)-|(?:^|\/)hy-(mt|image|video|3d|t1|turbo|large|standard|lite|vision|role|a13b|dense|moe|code)/,
    "tencent",
  ],
  [/grok/, "xai"],
  [
    /\bcommand-?(r|a|light|nightly)|\bcommand\b|cohere|(?:^|\/)(?:c4ai-aya|aya-)|(?:^|[^a-z-])(embed|rerank)-(v-?\d|english|multilingual)/,
    "cohere",
  ],
  [/pixtral|codestral|ministral|magistral|devstral|voxtral|leanstral|mixtral|mistral/, "mistral"],
  [/granite/, "ibm"],
  [/\blfm-?\d|\blfm\b/, "liquid"],
  [/jamba/, "ai21"],
  [/stepfun|\bstep-\d|step-r1|step-audio|stepaudio|\bstep-(tts|asr)/, "stepfun"],
  [/minimax|\babab|hailuo/, "minimax"],
  [/\breka-|\breka\b/, "reka"],
  [/sonar|(?:^|\/)pplx-|perplexity/, "perplexity"],
  [/falcon/, "tii"],
  [/deepgram/, "deepgram"],
  [/\beleven[_-]|elevenlabs/, "elevenlabs"],
  [/sakana|\bfugu-|\bnamazu\b/, "sakana"],
  [/\bsarvam/, "sarvam"],
  [/palmyra/, "writer"],
  [/\binkling\b/, "thinkingmachines"],
  [/(?:^|\/)jev(?:$|[-._])|typesafe/, "typesafe"],
  [/(?:^|\/)eu-jeff(?:$|[-._])/, "eu-jev"],
  [/(?:^|\/)(?:pareto|union-?alpha)(?:$|[-._])/, "unbiased"],
  [/taichu/, "taichu"],
  [/(?:^|\/)(?:olmo|molmo|olm-?ocr)/, "allenai"],
  [/(?:^|\/)solar-/, "upstage"],
  [/(?:^|\/)mercury(?:$|[-._])/, "inception"],
  [/(?:^|\/)(?:trinity-|arcee-|afm-4\.5b|caller-large|maestro-reasoning|virtuoso-|coder-large|spotlight$)/, "arcee"],
  [/(?:^|\/)kat-/, "kwaipilot"],
  [/(?:^|\/)aion-/, "aion-labs"],
  [/(?:^|\/)(?:s2(?:\.1)?-pro|drama-\d|fish-?speech)/, "fishaudio"],
  [/(?:^|\/)intern-/, "internlm"],
  [/(?:^|\/)sonic(?:$|-\d)/, "cartesia"],
  [/(?:^|\/)(?:marengo|pegasus)-/, "twelvelabs"],
  [/(?:^|\/)rnj-/, "essential"],
  [/(?:^|\/)relace-/, "relace"],
  [/(?:^|\/)morph-/, "morph"],
  [/exaone/, "lg-ai"],
  [/(?:^|\/)mj_/, "midjourney"],
  [/(?:^|\/)arrow-\d/, "quiverai"],
  [/nemoretriever|openreasoning|(?:^|\/)nv-|(?:^|\/)neva-/, "nvidia"],
  [/(?:^|\/)seed-(?:tts|icl|oss|1|2)/, "bytedance"],
  [/bilibili-index|index-tts/, "indexteam"],
  [/(?:^|\/)(?:jan-nano|lucy-)/, "menlo"],
  [/(?:^|\/)v0-/, "v0"],
  [/(?:^|\/)composer-\d/, "cursor"],
  [/stable-(audio|diffusion|image|cascade|video|fast)|\bsdxl|\bsd3/, "stability"],
  [/\bjina/, "jina"],
  [/voyage/, "voyageai"],
  [/\bbge-|\bbge\b|baai/, "baai"],
  [/black-forest|\bflux-?\d|\bflux-(pro|dev|schnell|kontext|krea|1)|\bflux\b/, "bfl"],
  [/\bkling/, "kling"],
  [/recraft/, "recraft"],
  [/longcat/, "meituan"],
  [/\bling-(lite|plus|flash|mini|coder|omni|1t|\d)|\bling\b|bailing|inclusionai|\bring-(lite|flash|mini|1t|\d)|(?:^|\/)(?:ming-|llada)/, "inclusionai"],
  [/chatglm|autoglm|charglm|codegeex|cogview|cogvideo|\bglm-?\d|\bglm-|\bglm\b|zhipu/, "zhipu"],
  [/qwen|qwq|qvq|tongyi|wan(?:\d|x|-)|marco-o1|(?:^|\/)gte-(?:base|large|multilingual|qwen|rerank)/, "alibaba"],
  [/gemini|gemma|\bpalm-2|imagen|nano-?banana|(?:^|\/)(?:veo-?\d|lyria|chirp)|\bbison\b|\bgecko\b|text-embedding-00\d|text-multilingual-embedding/, "google"],
  [/codellama|llama|(?:^|\/)muse-(?:spark|wonder|ember|glimmer|image|video|voice)/, "meta"],
  [
    /\bgpt-|\bo1-|\bo3-|\bo4-|^o[134](?:$|[-.])|davinci|\bcurie\b|\bbabbage\b|text-ada-|\bwhisper\b|dall-e|\bchatgpt|\bsora\b|text-embedding-(ada|3)|omni-moderation|text-moderation|(?:^|\/)computer-use-preview/,
    "openai",
  ],
  [/claude/, "anthropic"],
  [/facebook|\bbart-|\bopt-\d|blenderbot/, "meta"],
  [/databricks/, "databricks"],
];

/**
 * Long-tail brand tokens sorted longest-first for final fallback classification.
 */
const BRAND_FALLBACK_TOKENS: ReadonlyArray<readonly [string, string]> = [
  ["nousresearch", "nousresearch"],
  ["essentialai", "essential"],
  ["assemblyai", "assemblyai"],
  ["elevenlabs", "elevenlabs"],
  ["inflection", "inflection"],
  ["midjourney", "midjourney"],
  ["alephalpha", "aleph-alpha"],
  ["sensenova", "sensetime"],
  ["fishaudio", "fishaudio"],
  ["kwaipilot", "kwaipilot"],
  ["microsoft", "microsoft"],
  ["stability", "stability"],
  ["antgroup", "antgroup"],
  ["baichuan", "baichuan"],
  ["ideogram", "ideogram"],
  ["internlm", "internlm"],
  ["openchat", "openchat"],
  ["pixverse", "pixverse"],
  ["tiangong", "skywork"],
  ["xuanyuan", "xuanyuan"],
  ["myshell", "myshell"],
  ["novelai", "novelai"],
  ["skywork", "skywork"],
  ["upstage", "upstage"],
  ["yuanbao", "tencent"],
  ["briaai", "bria"],
  ["haiper", "haiper"],
  ["hailuo", "minimax"],
  ["jimeng", "bytedance"],
  ["kolors", "kwaipilot"],
  ["runway", "runway"],
  ["yandex", "yandex"],
  ["arcee", "arcee"],
  ["coqui", "coqui"],
  ["hedra", "hedra"],
  ["llava", "llava"],
  ["tripo", "tripo3d"],
  ["dbrx", "databricks"],
  ["luma", "luma"],
  ["pika", "pika"],
  ["reve", "reve"],
  ["rwkv", "rwkv"],
  ["suno", "suno"],
  ["vidu", "vidu"],
];

/**
 * Vendor-gated sub-brand icon rules (ordered most specific first).
 * When `vendor` is specified on a rule, it ONLY activates if the model's resolved
 * vendor matches (preventing distillation/collision false positives such as
 * `deepseek-r1-distill-qwen` -> `qwen`, `baidu/musesteamer` -> `muse`, or
 * `deepgram/flux` -> `flux`).
 */
interface SubbrandRule {
  readonly pattern: RegExp;
  readonly iconSlug: string;
  readonly allowedVendors?: readonly string[];
}

const SUBBRAND_ICON_RULES: readonly SubbrandRule[] = [
  // Google sub-brands (nanobanana MUST precede gemini)
  {
    pattern: /nano-?banana|gemini-[^/]*-image/i,
    iconSlug: "nanobanana",
    allowedVendors: ["google"],
  },
  { pattern: /\bgemini/i, iconSlug: "gemini", allowedVendors: ["google"] },
  { pattern: /\bgemma/i, iconSlug: "gemma", allowedVendors: ["google"] },

  // Anthropic
  { pattern: /\bclaude/i, iconSlug: "claude", allowedVendors: ["anthropic"] },

  // xAI
  { pattern: /\bgrok/i, iconSlug: "grok", allowedVendors: ["xai"] },

  // OpenAI sub-brands
  { pattern: /\bsora\b|\bsora-/i, iconSlug: "sora", allowedVendors: ["openai"] },
  { pattern: /\bdall-?e/i, iconSlug: "dalle", allowedVendors: ["openai"] },

  // Alibaba Qwen
  { pattern: /qwen|qwq|qvq/i, iconSlug: "qwen", allowedVendors: ["alibaba"] },

  // ByteDance sub-brands
  { pattern: /seedream|seedance|seededit|jimeng/i, iconSlug: "jimeng", allowedVendors: ["bytedance"] },
  { pattern: /doubao/i, iconSlug: "doubao", allowedVendors: ["bytedance"] },

  // Moonshot Kimi
  { pattern: /kimi/i, iconSlug: "kimi", allowedVendors: ["moonshot"] },

  // MiniMax Hailuo
  { pattern: /hailuo/i, iconSlug: "hailuo", allowedVendors: ["minimax"] },

  // Baidu Wenxin / ERNIE
  { pattern: /ernie|wenxin/i, iconSlug: "wenxin", allowedVendors: ["baidu"] },

  // Zhipu sub-brands
  { pattern: /cogview/i, iconSlug: "cogview", allowedVendors: ["zhipu"] },
  { pattern: /cogvideo/i, iconSlug: "cogvideo", allowedVendors: ["zhipu"] },
  { pattern: /codegeex/i, iconSlug: "codegeex", allowedVendors: ["zhipu"] },
  { pattern: /glm-[^/]*v\b|glm-?4\.?\d*v\b/i, iconSlug: "glmv", allowedVendors: ["zhipu"] },
  { pattern: /chatglm/i, iconSlug: "chatglm", allowedVendors: ["zhipu"] },

  // Tencent Hunyuan
  {
    pattern: /hunyuan|(?:^|\/)hy(?:[34](?:\.\d+)?|-\d)-|(?:^|\/)hy-(mt|image|video|3d|t1|turbo|large|standard|lite|vision|role|a13b|dense|moe|code)/i,
    iconSlug: "hunyuan",
    allowedVendors: ["tencent"],
  },

  // Meta sub-brands (muse only for Meta, never Baidu musesteamer)
  { pattern: /(?:^|\/)muse(?:$|[-/])/i, iconSlug: "muse", allowedVendors: ["meta"] },
  { pattern: /codellama|llama/i, iconSlug: "llama", allowedVendors: ["meta"] },

  // Black Forest Labs FLUX (never Deepgram flux)
  { pattern: /\bflux/i, iconSlug: "flux", allowedVendors: ["bfl"] },

  // iFlytek Spark (never Firecrawl spark)
  { pattern: /spark/i, iconSlug: "spark", allowedVendors: ["iflytek"] },

  // InclusionAI / Ant Group Ling
  { pattern: /\bling(?:\b|-)/i, iconSlug: "ling", allowedVendors: ["inclusionai", "antgroup"] },

  // Amazon Nova (never Deepgram nova-3)
  {
    pattern: /\bnova-(\d+-)?(lite|micro|pro|premier|canvas|reel|sonic|omni)/i,
    iconSlug: "nova",
    allowedVendors: ["amazon"],
  },

  // Cohere sub-brands
  { pattern: /(?:^|\/)(?:c4ai-aya|aya-)/i, iconSlug: "aya", allowedVendors: ["cohere"] },
  { pattern: /\bcommand-?a/i, iconSlug: "commanda", allowedVendors: ["cohere"] },

  // 01.AI Yi
  { pattern: /\byi-\d|\byi-(lightning|vision|large|medium|coder|spark)|yi1\.5/i, iconSlug: "yi", allowedVendors: ["01-ai"] },

  // Kling
  { pattern: /\bkling/i, iconSlug: "kling", allowedVendors: ["kling"] },

  // SenseTime SenseNova
  { pattern: /sensenova/i, iconSlug: "sensenova", allowedVendors: ["sensetime"] },
];

const REGION_PREFIX_RE = /^(?:us|eu|global|apac|jp|au|ca)\./i;
const SUFFIX_TAG_RE = /:(?:free|thinking|extended|online|nitro|floor|beta|exacto)$/i;
const BEDROCK_VERSION_RE = /-v\d+:\d+$/i;
const VERTEX_DATE_RE = /@(?:20\d{6}|latest|default)$/i;

function normalizeKey(raw: string): string {
  return raw.trim().toLowerCase().replace(/^~/, "");
}

function stripSuffixTags(s: string): string {
  let out = s.trim();
  // Strip repeated tags like `:free`, `@20250514`, `-v2:0`
  for (let i = 0; i < 3; i++) {
    const prev = out;
    out = out
      .replace(SUFFIX_TAG_RE, "")
      .replace(VERTEX_DATE_RE, "")
      .replace(BEDROCK_VERSION_RE, "");
    if (out === prev) break;
  }
  return out;
}

function stripRegionPrefix(s: string): string {
  return s.replace(REGION_PREFIX_RE, "");
}

function stripTaskSegment(s: string): string {
  const parts = s.split("/");
  if (parts.length >= 3 && TASK_SEGMENTS.has(parts[parts.length - 1]!)) {
    return parts.slice(0, -1).join("/");
  }
  return s;
}

function resolveCanonicalVendorSlug(raw: string | undefined): string | null {
  if (!raw) return null;
  const key = normalizeKey(raw);
  if (!key) return null;
  if (VENDORS_BY_SLUG[key]) return key;
  const aliased = VENDOR_ALIASES[key];
  if (aliased && VENDORS_BY_SLUG[aliased]) return aliased;
  // Try stripping punctuation (e.g., "moonshot_ai" -> "moonshotai")
  const compact = key.replace(/[^a-z0-9]/g, "");
  if (compact && VENDORS_BY_SLUG[compact]) return compact;
  if (compact && VENDOR_ALIASES[compact] && VENDORS_BY_SLUG[VENDOR_ALIASES[compact]!]) {
    return VENDOR_ALIASES[compact]!;
  }
  return null;
}

function buildVendorMatch(
  vendorSlug: string,
  matchedBy: VendorMatchSource,
  confidence: "high" | "medium" | "low",
  familySlug?: string,
): VendorMatch {
  const canonical = resolveCanonicalVendorSlug(vendorSlug) ?? vendorSlug;
  const info: VendorInfo | undefined = VENDORS_BY_SLUG[canonical];
  return {
    vendorSlug: canonical,
    canonicalVendor: canonical,
    ...(info?.orgRef ? { orgRef: info.orgRef } : {}),
    displayName: info?.displayName ?? canonical,
    iconSlug: info?.iconSlug ?? (ICONS_BY_SLUG[canonical] ? canonical : null),
    ...(familySlug ? { familySlug } : {}),
    matchedBy,
    confidence,
  };
}

function keywordScan(text: string): string | null {
  for (const [re, vendor] of KEYWORD_VENDOR_RULES) {
    if (re.test(text)) return vendor;
  }
  return null;
}

function brandTokenScan(text: string): string | null {
  for (const [token, vendor] of BRAND_FALLBACK_TOKENS) {
    if (text.includes(token)) return vendor;
  }
  return null;
}

function decodeExactEntry(encoded: string): { v: string; f?: string } {
  const bar = encoded.indexOf("|");
  if (bar === -1) return { v: encoded };
  return { v: encoded.slice(0, bar), f: encoded.slice(bar + 1) };
}

function lookupRegistryExact(candidate: string): { v: string; f?: string } | null {
  const k = normalizeKey(candidate);
  if (!k) return null;
  const direct = REGISTRY_EXACT_MODELS[k];
  if (direct) return decodeExactEntry(direct);
  const stripped = stripSuffixTags(k);
  if (stripped !== k && REGISTRY_EXACT_MODELS[stripped]) {
    return decodeExactEntry(REGISTRY_EXACT_MODELS[stripped]!);
  }
  const regionless = stripRegionPrefix(stripped);
  if (regionless !== stripped && REGISTRY_EXACT_MODELS[regionless]) {
    return decodeExactEntry(REGISTRY_EXACT_MODELS[regionless]!);
  }
  return null;
}

/**
 * Resolves the canonical AI vendor/organization for any model ID, provider-wrapped
 * callId, router-prefixed ID, Bedrock/Vertex/Fireworks/Cloudflare ID, or bare model name.
 */
export function matchVendorByModel(
  modelInput: string,
  options: MatchVendorOptions = {},
): VendorMatch | null {
  const raw = modelInput.trim();
  if (!raw) {
    if (options.vendor) {
      const v = resolveCanonicalVendorSlug(options.vendor);
      if (v) return buildVendorMatch(v, "vendor-hint", "low", options.family);
    }
    return null;
  }

  const lower = normalizeKey(raw);
  const cleaned = stripSuffixTags(lower);

  // 1. Cloudflare Workers AI: `@cf/<org>/<model>` or `@hf/<org>/<model>`
  if (cleaned.startsWith("@cf/") || cleaned.startsWith("@hf/")) {
    const parts = cleaned.split("/");
    const org = parts[1] ?? "";
    const rest = parts.slice(2).join("/");
    if (org === "facebook") {
      return buildVendorMatch("meta", "cloudflare-namespace", "high", options.family);
    }
    const byOrg = resolveCanonicalVendorSlug(org) ?? keywordScan(org);
    if (byOrg) {
      return buildVendorMatch(byOrg, "cloudflare-namespace", "high", options.family);
    }
    const byRest = keywordScan(rest);
    if (byRest) {
      return buildVendorMatch(byRest, "keyword-rule", "medium", options.family);
    }
  }

  // 2. Google Vertex AI path: `publishers/<pub>/models/<model>`
  const vertexMatch = /^(?:.+\/)?publishers\/([^/]+)\/models\/(.+)$/i.exec(cleaned);
  if (vertexMatch) {
    const pub = vertexMatch[1]!;
    const modelSeg = vertexMatch[2]!;
    const exactVertex = lookupRegistryExact(`${pub}/${modelSeg}`) ?? lookupRegistryExact(modelSeg);
    if (exactVertex) {
      return buildVendorMatch(exactVertex.v, "registry-exact", "high", exactVertex.f ?? options.family);
    }
    if (!HOST_PREFIXES.has(pub)) {
      const byPub = resolveCanonicalVendorSlug(pub) ?? keywordScan(pub);
      if (byPub) {
        return buildVendorMatch(byPub, "vertex-publisher", "high", options.family);
      }
    }
    const byModel = keywordScan(modelSeg);
    if (byModel) {
      return buildVendorMatch(byModel, "keyword-rule", "medium", options.family);
    }
  }

  // 3. Fireworks path: `accounts/<acct>/models/<model>` -> unwrap `<model>`
  const fireworksMatch = /^(?:.+\/)?accounts\/[^/]+\/models\/(.+)$/i.exec(cleaned);
  const effective = fireworksMatch ? fireworksMatch[1]! : cleaned;

  // 4. Strip leading host/gateway/tier segments (`Pro/`, `Free/`, `openrouter/`, `together/`, ...)
  const taskStripped = stripTaskSegment(effective);
  const segments = taskStripped.split("/").filter(Boolean);
  let startIdx = 0;
  while (startIdx < segments.length - 1 && HOST_PREFIXES.has(segments[startIdx]!)) {
    startIdx++;
  }
  const unwrapped = segments.slice(startIdx).join("/");
  const bare = segments[segments.length - 1] ?? unwrapped;

  // 5. Exact model-registry match (models + provider bindings)
  // Check full/unwrapped first, then bare (skipping bare when an explicit non-host org prefix exists)
  const hasExplicitNonHostOrg =
    segments.length - startIdx >= 2 && !HOST_PREFIXES.has(segments[segments.length - 2]!);

  const exactFull =
    lookupRegistryExact(lower) ??
    lookupRegistryExact(effective) ??
    lookupRegistryExact(unwrapped) ??
    (!hasExplicitNonHostOrg ? lookupRegistryExact(bare) : null);

  if (exactFull) {
    return buildVendorMatch(exactFull.v, "registry-exact", "high", exactFull.f ?? options.family);
  }

  // 6. Non-host `org/model` namespace extraction (takes the org immediately preceding model)
  if (segments.length >= 2) {
    const orgSeg = segments[segments.length - 2]!;
    if (!HOST_PREFIXES.has(orgSeg)) {
      const byOrg = resolveCanonicalVendorSlug(orgSeg) ?? keywordScan(orgSeg);
      if (byOrg) {
        return buildVendorMatch(byOrg, "org-prefix", "high", options.family);
      }
    }
  }

  // 7. Ordered keyword rules (distillation & publisher precedence already encoded)
  const byKw = keywordScan(unwrapped) ?? (unwrapped !== lower ? keywordScan(lower) : null);
  if (byKw) {
    return buildVendorMatch(byKw, "keyword-rule", "medium", options.family);
  }

  // 8. Bedrock dot-notation (`anthropic.claude-*`, `us.amazon.nova-*`, `meta.llama*`)
  const regionlessBare = stripRegionPrefix(bare);
  const dotMatch = /^([a-z0-9-]+)\./.exec(regionlessBare);
  if (dotMatch) {
    const byDot = resolveCanonicalVendorSlug(dotMatch[1]);
    if (byDot) {
      return buildVendorMatch(byDot, "bedrock-dot-prefix", "high", options.family);
    }
  }

  // 9. Dash prefix or bare alias (`openai-foo`, `deepseek-bar`)
  const dashIdx = regionlessBare.indexOf("-");
  if (dashIdx > 0) {
    const head = regionlessBare.slice(0, dashIdx);
    if (!HOST_PREFIXES.has(head)) {
      const byDash = resolveCanonicalVendorSlug(head);
      if (byDash) {
        return buildVendorMatch(byDash, "dash-prefix", "medium", options.family);
      }
    }
  }
  const byBare = resolveCanonicalVendorSlug(regionlessBare);
  if (byBare) {
    return buildVendorMatch(byBare, "org-prefix", "medium", options.family);
  }

  // 10. Long-tail brand token fallback
  const byBrand = brandTokenScan(unwrapped);
  if (byBrand) {
    return buildVendorMatch(byBrand, "brand-token", "low", options.family);
  }

  // 11. Caller-provided fallback vendor hint
  if (options.vendor) {
    const hintVendor = resolveCanonicalVendorSlug(options.vendor);
    if (hintVendor) {
      return buildVendorMatch(hintVendor, "vendor-hint", "low", options.family);
    }
  }

  return null;
}

function makeResolvedIcon(
  slug: string,
  matchedBy: ResolvedIcon["matchedBy"],
  options?: MatchIconOptions,
): ResolvedIcon | null {
  const meta = ICONS_BY_SLUG[slug];
  if (!meta) return null;
  if (options?.category && meta.category !== options.category) {
    return null;
  }
  return { slug: meta.slug, meta, matchedBy };
}

/**
 * Resolves an icon by canonical slug, `org:ns/id`, `provider:ns/id`, `family:ns/id`,
 * display name, common vendor alias, or hyphen-boundary prefix fallback
 * (e.g. `alibaba-coding-plan-cn` -> `alibaba`, `kimi-for-coding` -> `kimi`).
 */
export function matchIconByVendor(
  vendorInput: string,
  options: MatchIconOptions = {},
): ResolvedIcon | null {
  const raw = vendorInput.trim();
  if (!raw) return null;
  const key = normalizeKey(raw);

  // 1. Exact canonical slug
  if (ICONS_BY_SLUG[key]) {
    const hit = makeResolvedIcon(key, "slug", options);
    if (hit) return hit;
  }

  // 2. Entity ref (`org:...`, `provider:...`, `family:...`) or explicit alias
  const byAlias = ICON_ALIASES[key];
  if (byAlias) {
    const matchedBy = /^(?:org|provider|family):/.test(key) ? "entityRef" : "alias";
    const hit = makeResolvedIcon(byAlias, matchedBy, options);
    if (hit) return hit;
  }

  // 3. Canonical vendor -> iconSlug
  const vendorSlug = resolveCanonicalVendorSlug(key);
  if (vendorSlug) {
    const vendor = VENDORS_BY_SLUG[vendorSlug];
    if (vendor?.iconSlug) {
      const hit = makeResolvedIcon(vendor.iconSlug, "vendor", options);
      if (hit) return hit;
    }
  }

  // 4. Compact alphanumeric lookup (e.g. "Black Forest Labs" -> "blackforestlabs")
  const compact = key.replace(/[^a-z0-9]/g, "");
  if (compact) {
    if (ICONS_BY_SLUG[compact]) {
      const hit = makeResolvedIcon(compact, "alias", options);
      if (hit) return hit;
    }
    const compactAlias = ICON_ALIASES[compact];
    if (compactAlias) {
      const hit = makeResolvedIcon(compactAlias, "alias", options);
      if (hit) return hit;
    }
  }

  // 5. Longest hyphen-boundary prefix fallback
  // (e.g., `alibaba-coding-plan-cn` -> `alibaba`, `kimi-for-coding` -> `kimi`, `zai-coding-plan` -> `zai`)
  const parts = key.replace(/[^a-z0-9-]+/g, "-").split("-").filter(Boolean);
  for (let len = parts.length - 1; len >= 1; len--) {
    const prefix = parts.slice(0, len).join("-");
    if (ICONS_BY_SLUG[prefix]) {
      const hit = makeResolvedIcon(prefix, "prefixFallback", options);
      if (hit) return hit;
    }
    const prefixAlias = ICON_ALIASES[prefix];
    if (prefixAlias) {
      const hit = makeResolvedIcon(prefixAlias, "prefixFallback", options);
      if (hit) return hit;
    }
    const prefixVendor = resolveCanonicalVendorSlug(prefix);
    if (prefixVendor && VENDORS_BY_SLUG[prefixVendor]?.iconSlug) {
      const hit = makeResolvedIcon(VENDORS_BY_SLUG[prefixVendor]!.iconSlug!, "prefixFallback", options);
      if (hit) return hit;
    }
  }

  return null;
}

function resolveSubbrandIcon(
  textCandidates: readonly string[],
  vendorSlug: string | null,
): IconMeta | null {
  for (const rule of SUBBRAND_ICON_RULES) {
    if (
      vendorSlug &&
      rule.allowedVendors &&
      !rule.allowedVendors.includes(vendorSlug)
    ) {
      continue;
    }
    for (const candidate of textCandidates) {
      if (candidate && rule.pattern.test(candidate)) {
        const meta = ICONS_BY_SLUG[rule.iconSlug];
        if (meta) return meta;
      }
    }
  }
  return null;
}

/**
 * Resolves the best icon for a model ID (or model + optional vendor/family/displayName).
 *
 * When `preferSubbrand` is `true` (default), resolves dedicated model sub-brand icons
 * first (Claude, Gemini, NanoBanana, Gemma, Grok, Qwen, Doubao, Jimeng, Sora, Kimi,
 * Hailuo, Kling, Ling, CogView, CogVideo, CodeGeeX, Wenxin, Hunyuan, Llama, Muse,
 * FLUX, Spark, Nova, Aya, Yi, etc.) gated by vendor compatibility so distillations
 * and homonyms never mis-attribute, then falls back to the parent vendor icon.
 */
export function matchIconByModel(
  modelInput: string,
  options: MatchModelIconOptions = {},
): ResolvedModelIcon | null {
  const preferSubbrand = options.preferSubbrand ?? true;
  const trimmed = modelInput.trim();

  // 1. Resolve vendor first (gives authoritative publisher for distillation/homonym gating)
  const vendor = matchVendorByModel(trimmed, {
    vendor: options.vendor,
    family: options.family,
  });

  // 2. Sub-brand resolution (gated by vendor compatibility)
  if (preferSubbrand) {
    // Explicit family hint (e.g. `family:google/gemini` or `google/gemini` or `claude`)
    const familyRef = options.family ?? vendor?.familySlug;
    if (familyRef) {
      const famKey = familyRef.startsWith("family:") ? familyRef : `family:${familyRef}`;
      const byFam = matchIconByVendor(famKey) ?? matchIconByVendor(familyRef);
      if (byFam && byFam.meta.category === "subbrand") {
        // Still guard against nanobanana overriding generic gemini family for image models
        if (byFam.slug === "gemini" && /nano-?banana|gemini-[^/]*-image/i.test(trimmed)) {
          const nano = ICONS_BY_SLUG.nanobanana;
          if (nano) {
            return {
              slug: nano.slug,
              meta: nano,
              vendor,
              isSubbrand: true,
              matchedBy: "subbrand-rule",
            };
          }
        }
        return {
          slug: byFam.slug,
          meta: byFam.meta,
          vendor,
          isSubbrand: true,
          matchedBy: "family-hint",
        };
      }
    }

    const candidates = [trimmed, options.displayName ?? "", options.family ?? ""].filter(Boolean);
    const subMeta = resolveSubbrandIcon(candidates, vendor?.canonicalVendor ?? null);
    if (subMeta) {
      return {
        slug: subMeta.slug,
        meta: subMeta,
        vendor,
        isSubbrand: true,
        matchedBy: "subbrand-rule",
      };
    }
  }

  // 3. Fallback to matched vendor's icon
  if (vendor) {
    const vendorIcon =
      (vendor.iconSlug ? matchIconByVendor(vendor.iconSlug) : null) ??
      matchIconByVendor(vendor.canonicalVendor);
    if (vendorIcon) {
      return {
        slug: vendorIcon.slug,
        meta: vendorIcon.meta,
        vendor,
        isSubbrand: vendorIcon.meta.category === "subbrand",
        matchedBy: "vendor-icon",
      };
    }
  }

  // 4. Fallback to caller's explicit vendor option (even if modelInput matched nothing)
  if (options.vendor) {
    const hintIcon = matchIconByVendor(options.vendor);
    if (hintIcon) {
      return {
        slug: hintIcon.slug,
        meta: hintIcon.meta,
        vendor,
        isSubbrand: hintIcon.meta.category === "subbrand",
        matchedBy: "vendor-icon",
      };
    }
  }

  // 5. Direct icon slug fallback (e.g., passing a client/tool name directly)
  if (trimmed) {
    const direct = matchIconByVendor(trimmed);
    if (direct) {
      return {
        slug: direct.slug,
        meta: direct.meta,
        vendor,
        isSubbrand: direct.meta.category === "subbrand",
        matchedBy: "direct-icon",
      };
    }
  }

  return null;
}

/**
 * Returns metadata for a single icon by canonical slug, alias, or entity ref.
 */
export function getIconMeta(slugOrRef: string): IconMeta | null {
  return matchIconByVendor(slugOrRef)?.meta ?? null;
}

/**
 * Lists all icons in the library, optionally filtered by category (`org`, `provider`, `subbrand`, `client`).
 */
export function listIcons(filter?: { category?: IconCategory }): IconMeta[] {
  const all = ICON_SLUGS.map((slug) => ICONS_BY_SLUG[slug]!);
  if (!filter?.category) return all;
  return all.filter((icon) => icon.category === filter.category);
}

/**
 * Lists all known vendors indexed from `model-registry` and brand metadata.
 */
export function listVendors(): VendorInfo[] {
  return Object.values(VENDORS_BY_SLUG);
}
