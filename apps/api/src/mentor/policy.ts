import { getDb } from '../db.js';

/**
 * Why a request is being routed, rather than which model it lands on. The caller picks an
 * intent; the table picks the model. Nothing outside this file names a model.
 */
export type MentorTier = 'default' | 'deep' | 'premium' | 'utility';

/**
 * Defaults, overridable by env and then by the table.
 *
 * The provider is Google Gemini (`GEMINI_API_KEY` in apps/api/.env). §4.7 was written
 * against Anthropic; the tier machinery is what the spec actually asked for, and it is
 * provider-agnostic by design — the model IDs are data, so switching back is an UPDATE on
 * this table plus a transport module, not a rewrite.
 *
 * These IDs are deliberate pins, not evergreen pointers. Changing one is a
 * prompt-regression run, not a typo fix.
 */
const DEFAULT_MODELS: Record<MentorTier, string> = {
  // The 80% case: several tool calls, then a reading that has to hold three nested periods
  // and their relationships in mind at once. Flash is fast enough to feel like a chat and
  // strong enough at function calling to be trusted with the tool loop.
  default: 'gemini-3.6-flash',
  // Multi-step readings and plan reasoning, where the extra latency buys something.
  deep: 'gemini-3.1-pro-preview',
  // Optional maximum-capability tier. Not wired to a paywall yet (M6).
  premium: 'gemini-3.1-pro-preview',
  // Thread titling, intent classification, the safety pre-check: cheap, fast, high volume.
  utility: 'gemini-3.5-flash-lite',
};

const ENV_KEY: Record<MentorTier, string> = {
  default: 'MENTOR_MODEL_DEFAULT',
  deep: 'MENTOR_MODEL_DEEP',
  premium: 'MENTOR_MODEL_PREMIUM',
  utility: 'MENTOR_MODEL_UTILITY',
};

const TIERS: MentorTier[] = ['default', 'deep', 'premium', 'utility'];

/** Kept for API compatibility; application token budgets are disabled. */
export interface Budget { soft: number; hard: number }
export const budget = (): Budget => ({ soft: Infinity, hard: Infinity });

/**
 * Seed the policy table. Idempotent: an existing row is left alone, because it may have
 * been changed deliberately at runtime and a restart must not silently revert that.
 * Delete the row to fall back to env/defaults.
 */
export function seedModelPolicy(): void {
  const db = getDb();
  const insert = db.prepare(
    'INSERT INTO mentor_model_policy (tier, model_id) VALUES (?, ?) ON CONFLICT(tier) DO NOTHING',
  );
  for (const tier of TIERS) {
    insert.run(tier, process.env[ENV_KEY[tier]]?.trim() || DEFAULT_MODELS[tier]);
  }
}

/** The model ID currently serving a tier. Falls through table -> env -> default. */
export function modelFor(tier: MentorTier): string {
  const row = getDb()
    .prepare('SELECT model_id FROM mentor_model_policy WHERE tier = ?')
    .get(tier) as { model_id: string } | undefined;
  return row?.model_id || process.env[ENV_KEY[tier]]?.trim() || DEFAULT_MODELS[tier];
}

/** The whole table, for the account screen and for support triage. */
export function modelPolicy(): Record<MentorTier, string> {
  return Object.fromEntries(TIERS.map((t) => [t, modelFor(t)])) as Record<MentorTier, string>;
}

/** Point a tier at a different model without a deploy. Returns the value now in force. */
export function setModelFor(tier: MentorTier, modelId: string): string {
  const id = modelId.trim();
  if (!id) throw new Error('A model ID is required.');
  getDb()
    .prepare(
      `INSERT INTO mentor_model_policy (tier, model_id, updated_at) VALUES (?, ?, datetime('now'))
       ON CONFLICT(tier) DO UPDATE SET model_id = excluded.model_id, updated_at = datetime('now')`,
    )
    .run(tier, id);
  return modelFor(tier);
}

/** Usage remains observable but never downgrades or blocks the requested model tier. */
export function tierUnderBudget(
  requested: MentorTier,
  _spentToday: number,
  _budget: Budget = budget(),
): { tier: MentorTier; degraded: boolean; blocked: boolean } {
  return { tier: requested, degraded: false, blocked: false };
}
