export type AiSource =
  | "chatgpt"
  | "perplexity"
  | "claude"
  | "gemini"
  | "copilot"
  | "you"
  | "phind"
  | "kagi";

const AI_HOST_PATTERNS: ReadonlyArray<readonly [RegExp, AiSource]> = [
  [/^(?:[\w-]+\.)*(?:chatgpt\.com|chat\.openai\.com)$/i, "chatgpt"],
  [/^(?:[\w-]+\.)*perplexity\.ai$/i, "perplexity"],
  [/^(?:[\w-]+\.)*claude\.ai$/i, "claude"],
  [/^(?:[\w-]+\.)*(?:gemini\.google\.com|bard\.google\.com)$/i, "gemini"],
  [/^(?:[\w-]+\.)*copilot\.microsoft\.com$/i, "copilot"],
  [/^(?:[\w-]+\.)*you\.com$/i, "you"],
  [/^(?:[\w-]+\.)*phind\.com$/i, "phind"],
  [/^(?:[\w-]+\.)*kagi\.com$/i, "kagi"],
];

const AI_UTM_ALIASES: ReadonlyArray<readonly [RegExp, AiSource]> = [
  [/chatgpt|openai/i, "chatgpt"],
  [/perplexity/i, "perplexity"],
  [/claude|anthropic/i, "claude"],
  [/gemini|bard/i, "gemini"],
  [/copilot/i, "copilot"],
  [/^you(\.com)?$/i, "you"],
  [/phind/i, "phind"],
  [/kagi/i, "kagi"],
];

function matchHost(host: string): AiSource | null {
  for (const [pattern, source] of AI_HOST_PATTERNS) {
    if (pattern.test(host)) {
      return source;
    }
  }
  return null;
}

/** Detect an AI search or assistant referral source from document.referrer or utm_source. */
export function detectAiSource(referrer: string, search: string): AiSource | null {
  if (referrer) {
    try {
      const host = new URL(referrer).hostname;
      const fromReferrer = matchHost(host);
      if (fromReferrer) {
        return fromReferrer;
      }
    } catch {
      // Ignore malformed referrer URLs
    }
  }

  if (search) {
    try {
      const params = new URLSearchParams(search);
      const utmSource = params.get("utm_source")?.trim();
      if (utmSource) {
        for (const [pattern, source] of AI_UTM_ALIASES) {
          if (pattern.test(utmSource)) {
            return source;
          }
        }
      }
    } catch {
      // Ignore malformed query strings
    }
  }

  return null;
}

