export interface QuotaStore {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
}

export interface QuotaConfig {
  inviteCodesRaw?: string;
  dailyCodeCap: number;
  globalDailyCap: number;
}

export interface QuotaCheckResult {
  allowed: boolean;
  status: number;
  reason?: 'invalid_code' | 'code_cap' | 'global_cap';
  message?: string;
  remainingForCode?: number;
  remainingGlobal?: number;
}

export function getUtcDateKey(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export function parseInviteCodes(raw?: string): Set<string> {
  if (!raw) return new Set();
  return new Set(
    raw
      .split(',')
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean)
  );
}

export async function checkAndConsumeQuota(
  store: QuotaStore,
  rawCode: string,
  config: QuotaConfig,
  now: Date = new Date()
): Promise<QuotaCheckResult> {
  const code = rawCode.trim().toUpperCase();
  const validCodes = parseInviteCodes(config.inviteCodesRaw);

  if (validCodes.size > 0 && !validCodes.has(code)) {
    return {
      allowed: false,
      status: 403,
      reason: 'invalid_code',
      message:
        'That invite code is not active right now. Check the spelling, or tap "Use my own Gemini key" below.',
    };
  }

  const day = getUtcDateKey(now);
  const globalKey = `global:${day}`;
  const codeKey = `code:${code || 'DEFAULT'}:${day}`;

  const globalCount = Number((await store.get(globalKey)) ?? '0') || 0;
  if (globalCount >= config.globalDailyCap) {
    return {
      allowed: false,
      status: 429,
      reason: 'global_cap',
      message:
        "Today's shared practice quota is full. Come back tomorrow, or paste your own free Gemini key in settings to continue right away.",
      remainingForCode: 0,
      remainingGlobal: 0,
    };
  }

  const codeCount = Number((await store.get(codeKey)) ?? '0') || 0;
  if (codeCount >= config.dailyCodeCap) {
    return {
      allowed: false,
      status: 429,
      reason: 'code_cap',
      message: `You've used all ${config.dailyCodeCap} free shared turns for this code today. Come back tomorrow, or use your own free Gemini key to keep practising.`,
      remainingForCode: 0,
      remainingGlobal: Math.max(0, config.globalDailyCap - globalCount),
    };
  }

  const ttlSeconds = 48 * 60 * 60;
  await Promise.all([
    store.put(globalKey, String(globalCount + 1), { expirationTtl: ttlSeconds }),
    store.put(codeKey, String(codeCount + 1), { expirationTtl: ttlSeconds }),
  ]);

  return {
    allowed: true,
    status: 200,
    remainingForCode: Math.max(0, config.dailyCodeCap - (codeCount + 1)),
    remainingGlobal: Math.max(0, config.globalDailyCap - (globalCount + 1)),
  };
}

export function createMemoryQuotaStore(): QuotaStore {
  const map = new Map<string, string>();
  return {
    async get(key) {
      return map.get(key) ?? null;
    },
    async put(key, value) {
      map.set(key, value);
    },
  };
}
