import { ataiConfigured, describeAtaiError, getAtai } from './atai';
import type { AnalyticsSummaryResult, AnalyticsTimelineResult } from '@atai-group/sdk';

export interface AnalyticsResult {
  ok: boolean;
  configured: boolean;
  error?: string;
  summary: AnalyticsSummaryResult | null;
  timeline: AnalyticsTimelineResult | null;
}

export async function loadAnalytics(windowDays = 30): Promise<AnalyticsResult> {
  const base = { configured: ataiConfigured(), summary: null, timeline: null } as AnalyticsResult;
  if (!ataiConfigured()) {
    return {
      ...base,
      ok: false,
      error: 'Analytics are unavailable: ATAI_API_KEY is not configured on the server.',
    };
  }
  try {
    const [summary, timeline] = await Promise.all([
      getAtai().analytics.summary({ windowDays }),
      getAtai().analytics.timeline({ limit: 20 }),
    ]);
    return { ...base, ok: true, summary, timeline };
  } catch (error) {
    return { ...base, ok: false, error: describeAtaiError(error) };
  }
}
