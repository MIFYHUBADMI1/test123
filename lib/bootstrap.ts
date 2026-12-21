import { ensureAdminSeed } from './auth';
import { getSettings } from './repo';

let bootstrap: Promise<void> | null = null;

/**
 * Runs the one-time server setup: seeds the administrator from the environment
 * when present and materialises default settings. Safe to call per request.
 */
export function ensureBootstrap(): Promise<void> {
  if (!bootstrap) {
    bootstrap = (async () => {
      try {
        await ensureAdminSeed();
      } catch (error) {
        console.error('[bootstrap] admin seed failed', error);
      }
      try {
        await getSettings();
      } catch (error) {
        console.error('[bootstrap] settings load failed', error);
      }
    })();
  }
  return bootstrap;
}
