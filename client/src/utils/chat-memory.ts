export type ChatMemorySettings = {
  verbatimHistoryChats: number;
  verbatimHistoryTokens: number;
  summaryTokens: number;
  summaryQueryTokens: number;
  summaryReplyTokens: number;
};

export const DEFAULT_CHAT_MEMORY_SETTINGS: ChatMemorySettings = {
  verbatimHistoryChats: 8,
  verbatimHistoryTokens: 3000,
  summaryTokens: 1000,
  summaryQueryTokens: 60,
  summaryReplyTokens: 90,
};

export const CHAT_MEMORY_SETTING_LIMITS: Record<
  keyof ChatMemorySettings,
  number
> = {
  verbatimHistoryChats: 8,
  verbatimHistoryTokens: 3000,
  summaryTokens: 1000,
  summaryQueryTokens: 60,
  summaryReplyTokens: 90,
};

export const CHAT_MEMORY_MAX_PINNED_FACTS = 12;

const LEGACY_CHARS_PER_TOKEN = 4;

const toFiniteNumber = (value: unknown): number | null => {
  if (
    value === null ||
    value === undefined ||
    (typeof value === "string" && value.trim() === "")
  ) {
    return null;
  }

  const parsedValue = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsedValue) ? parsedValue : null;
};

export const clampChatMemorySetting = (
  key: keyof ChatMemorySettings,
  value: number,
): number =>
  Math.min(
    Math.max(0, Math.floor(value)),
    CHAT_MEMORY_SETTING_LIMITS[key],
  );

const resolveNonNegativeInteger = (
  value: unknown,
  fallback: number,
  maximum: number,
): number => {
  const parsedValue = toFiniteNumber(value);

  return parsedValue === null
    ? fallback
    : Math.min(Math.max(0, Math.floor(parsedValue)), maximum);
};

const resolveTokenBudget = (
  tokenValue: unknown,
  legacyCharValue: unknown,
  fallback: number,
  maximum: number,
): number => {
  const parsedTokenValue = toFiniteNumber(tokenValue);

  if (parsedTokenValue !== null) {
    return Math.min(Math.max(0, Math.floor(parsedTokenValue)), maximum);
  }

  const parsedLegacyChars = toFiniteNumber(legacyCharValue);

  if (parsedLegacyChars !== null) {
    return Math.min(
      Math.max(0, Math.floor(parsedLegacyChars / LEGACY_CHARS_PER_TOKEN)),
      maximum,
    );
  }

  return fallback;
};

type LegacyChatMemorySettings = {
  verbatimHistoryChars?: unknown;
  summaryChars?: unknown;
  summaryQueryChars?: unknown;
  summaryReplyChars?: unknown;
};

export const resolveChatMemorySettings = (
  value: unknown,
): ChatMemorySettings => {
  const settings =
    value && typeof value === "object"
      ? (value as Partial<Record<keyof ChatMemorySettings, unknown>> &
          LegacyChatMemorySettings)
      : {};

  return {
    verbatimHistoryChats: resolveNonNegativeInteger(
      settings.verbatimHistoryChats,
      DEFAULT_CHAT_MEMORY_SETTINGS.verbatimHistoryChats,
      CHAT_MEMORY_SETTING_LIMITS.verbatimHistoryChats,
    ),
    verbatimHistoryTokens: resolveTokenBudget(
      settings.verbatimHistoryTokens,
      settings.verbatimHistoryChars,
      DEFAULT_CHAT_MEMORY_SETTINGS.verbatimHistoryTokens,
      CHAT_MEMORY_SETTING_LIMITS.verbatimHistoryTokens,
    ),
    summaryTokens: resolveTokenBudget(
      settings.summaryTokens,
      settings.summaryChars,
      DEFAULT_CHAT_MEMORY_SETTINGS.summaryTokens,
      CHAT_MEMORY_SETTING_LIMITS.summaryTokens,
    ),
    summaryQueryTokens: resolveTokenBudget(
      settings.summaryQueryTokens,
      settings.summaryQueryChars,
      DEFAULT_CHAT_MEMORY_SETTINGS.summaryQueryTokens,
      CHAT_MEMORY_SETTING_LIMITS.summaryQueryTokens,
    ),
    summaryReplyTokens: resolveTokenBudget(
      settings.summaryReplyTokens,
      settings.summaryReplyChars,
      DEFAULT_CHAT_MEMORY_SETTINGS.summaryReplyTokens,
      CHAT_MEMORY_SETTING_LIMITS.summaryReplyTokens,
    ),
  };
};
