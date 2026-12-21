import { NextResponse } from 'next/server';
import { ValidationError } from './validation';
import { StoreError } from './store';

export const json = (body: unknown, status = 200) => NextResponse.json(body, { status });

export function apiError(error: unknown, fallback = 'Something went wrong.') {
  if (error instanceof ValidationError) return json({ error: error.message }, 400);
  if (error instanceof StoreError) return json({ error: error.message }, 503);
  console.error('[api]', error);
  const message = error instanceof Error ? error.message : fallback;
  return json({ error: message }, 500);
}

export async function readJson(request: Request): Promise<Record<string, unknown>> {
  try {
    const body = await request.json();
    if (!body || typeof body !== 'object' || Array.isArray(body)) return {};
    return body as Record<string, unknown>;
  } catch {
    return {};
  }
}

export const requestIp = (request: Request): string =>
  request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';

export const requestAgent = (request: Request): string | null =>
  request.headers.get('user-agent')?.slice(0, 240) ?? null;
