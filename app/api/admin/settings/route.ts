import { apiError, json, readJson } from '@/lib/api';
import { adminUser } from '@/lib/admin';
import { getSettings, logAdmin, saveSettings } from '@/lib/repo';
import { Plan } from '@/lib/plans';
import { cleanText, optionalText, toBool, ValidationError } from '@/lib/validation';
import { cleanEmail } from '@/lib/validation';

export async function POST(request: Request) {
  try {
    const admin = await adminUser();
    if (!admin) return json({ error: 'Administrator access required.' }, 403);

    const body = await readJson(request);
    const current = await getSettings();
    const patch: Record<string, unknown> = {};

    if (body.siteName !== undefined) patch.siteName = cleanText(body.siteName, 60, 'Site name');
    if (body.tagline !== undefined) patch.tagline = cleanText(body.tagline, 160, 'Tagline');
    if (body.supportEmail !== undefined) patch.supportEmail = cleanEmail(body.supportEmail);
    if (body.referralRewardText !== undefined) {
      patch.referralRewardText = cleanText(body.referralRewardText, 240, 'Referral reward text');
    }
    if (body.referralMilestone !== undefined) {
      const milestone = Number(body.referralMilestone);
      if (!Number.isInteger(milestone) || milestone < 0 || milestone > 100) {
        throw new ValidationError('Referral milestone must be a whole number between 0 and 100.');
      }
      patch.referralMilestone = milestone;
    }
    if (body.notifyOnSignup !== undefined) patch.notifyOnSignup = toBool(body.notifyOnSignup);
    if (body.notifyOnLaunch !== undefined) patch.notifyOnLaunch = toBool(body.notifyOnLaunch);
    if (body.featureFlags && typeof body.featureFlags === 'object') {
      const flags = body.featureFlags as Record<string, unknown>;
      patch.featureFlags = {
        aiCopy: toBool(flags.aiCopy),
        referrals: toBool(flags.referrals),
        publicDirectory: toBool(flags.publicDirectory),
      };
    }

    if (Array.isArray(body.plans)) {
      const plans: Plan[] = body.plans.map((raw, index) => {
        const item = (raw ?? {}) as Record<string, unknown>;
        const id = String(item.id ?? '').trim() || `plan-${index + 1}`;
        const price = Number(item.priceMonthly);
        const maxWaitlists = Number(item.maxWaitlists);
        const maxSignups = Number(item.maxSignups);
        if (!Number.isFinite(price) || price < 0) throw new ValidationError(`Plan ${index + 1}: price must be 0 or more.`);
        if (!Number.isInteger(maxWaitlists) || maxWaitlists < 1) {
          throw new ValidationError(`Plan ${index + 1}: waitlist limit must be at least 1.`);
        }
        if (!Number.isInteger(maxSignups) || maxSignups < 1) {
          throw new ValidationError(`Plan ${index + 1}: signup limit must be at least 1.`);
        }
        if (typeof item.productId === 'string' && item.productId.trim() && !/^pdt_[A-Za-z0-9_-]{3,}$/.test(item.productId.trim())) {
          throw new ValidationError(`Plan ${index + 1}: product id must look like pdt_…`);
        }
        const existing = current.plans.find((plan) => plan.id === id);
        return {
          id,
          name: cleanText(item.name, 40, `Plan ${index + 1} name`),
          priceMonthly: price,
          maxWaitlists,
          maxSignups,
          blurb: optionalText(item.blurb, 200, `Plan ${index + 1} blurb`) ?? '',
          features:
            typeof item.features === 'string'
              ? item.features
                  .split('\n')
                  .map((line) => line.trim())
                  .filter(Boolean)
                  .slice(0, 8)
              : existing?.features ?? [],
          productEnv: existing?.productEnv,
          productId:
            typeof item.productId === 'string' && item.productId.trim()
              ? item.productId.trim()
              : undefined,
          highlighted: toBool(item.highlighted),
        };
      });
      if (plans.length === 0) throw new ValidationError('Keep at least one plan.');
      patch.plans = plans;
    }

    if (Object.keys(patch).length === 0) throw new ValidationError('Nothing to save.');
    await saveSettings(patch as never);
    await logAdmin(admin, 'settings_updated', 'site', { keys: Object.keys(patch) });
    return json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
