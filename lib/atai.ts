import { Atai } from '@atai-group/sdk';

let client: Atai | null = null;

export function getAtai(): Atai {
  if (!client) client = Atai.fromEnv();
  return client;
}

export const ataiConfigured = (): boolean => Boolean(process.env.ATAI_API_KEY?.trim());

export interface RuntimeHealth {
  ok: boolean;
  status: 'connected' | 'not_configured' | 'unreachable';
  message?: string;
  environment?: string;
  checkedAt: string;
}

let healthCache: { value: RuntimeHealth; at: number } | null = null;
const HEALTH_TTL_MS = 60_000;

export async function runtimeHealth(force = false): Promise<RuntimeHealth> {
  if (!ataiConfigured()) {
    return {
      ok: false,
      status: 'not_configured',
      message: 'ATAI_API_KEY is not set. Capability features are disabled until the runtime key is provisioned.',
      checkedAt: new Date().toISOString(),
    };
  }
  if (!force && healthCache && Date.now() - healthCache.at < HEALTH_TTL_MS) return healthCache.value;
  try {
    const result = await getAtai().health.check();
    const value: RuntimeHealth = {
      ok: true,
      status: 'connected',
      environment: result.identity?.environment,
      checkedAt: new Date().toISOString(),
    };
    healthCache = { value, at: Date.now() };
    return value;
  } catch (error) {
    const value: RuntimeHealth = {
      ok: false,
      status: 'unreachable',
      message: describeAtaiError(error),
      checkedAt: new Date().toISOString(),
    };
    healthCache = { value, at: Date.now() };
    return value;
  }
}

export function describeAtaiError(error: unknown): string {
  if (!error) return 'The runtime call failed.';
  const candidate = error as { code?: string; message?: string; status?: number };
  if (candidate.code === 'atai_missing_api_key') {
    return 'ATAI_API_KEY is missing on the server, so this capability cannot run.';
  }
  if (candidate.code === 'atai_network_error' || candidate.code === 'atai_timeout') {
    return 'The Atai runtime could not be reached. Check the deployment network and retry.';
  }
  return candidate.message || 'The Atai runtime rejected the request.';
}

/** Fire-and-forget product analytics. Never blocks or breaks a user flow. */
export async function track(
  name: string,
  options: { userId?: string; visitorId?: string; path?: string; properties?: Record<string, unknown>; revenue?: { amount: number; currency: string } } = {},
): Promise<void> {
  if (!ataiConfigured()) return;
  try {
    await getAtai().analytics.track({
      events: [
        {
          name,
          kind: 'custom',
          userId: options.userId,
          visitorId: options.visitorId,
          path: options.path,
          properties: options.properties as never,
          revenue: options.revenue,
        },
      ],
    });
  } catch (error) {
    console.error('[atai.analytics.track]', describeAtaiError(error));
  }
}

export async function sendEmail(input: { to: string[]; subject: string; text: string; html?: string }): Promise<{ ok: boolean; error?: string }> {
  if (!ataiConfigured()) return { ok: false, error: 'ATAI_API_KEY is not configured.' };
  try {
    await getAtai().email.send(input);
    return { ok: true };
  } catch (error) {
    const message = describeAtaiError(error);
    console.error('[atai.email.send]', message);
    return { ok: false, error: message };
  }
}
