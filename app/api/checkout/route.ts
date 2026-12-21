import { apiError, json, readJson } from '@/lib/api';
import { currentUser } from '@/lib/auth';
import { getSettings } from '@/lib/repo';
import { ataiConfigured, describeAtaiError, getAtai } from '@/lib/atai';
import { siteUrl } from '@/lib/config';
import { ValidationError } from '@/lib/validation';

export async function POST(request: Request) {
  try {
    const user = await currentUser();
    if (!user) return json({ error: 'Sign in to upgrade your plan.' }, 401);

    const body = await readJson(request);
    const planId = String(body.planId ?? '');
    const settings = await getSettings();
    const plan = settings.plans.find((item) => item.id === planId);
    if (!plan) throw new ValidationError('Unknown plan.');
    if (plan.priceMonthly <= 0) return json({ error: 'The free plan does not need checkout.' }, 400);

    if (!ataiConfigured()) {
      return json(
        { error: 'Payments are not connected: ATAI_API_KEY is missing on the server.' }, 503);
    }
    const productId =
      plan.productId?.trim() || (plan.productEnv ? process.env[plan.productEnv]?.trim() : '');
    if (!productId) {
      return json(
        {
          error: `This plan has no catalog product yet. Add a pdt_ product id for ${plan.name} in the owner console under Settings → Plans.`,
        }, 503);
    }

    const checkout = await getAtai().payments.createCheckout({
      items: [{ productId }],
      idempotencyKey: `plan-${plan.id}-${user.id}-${Date.now()}`,
      successUrl: `${siteUrl()}/dashboard?checkout=success&plan=${plan.id}`,
      cancelUrl: `${siteUrl()}/pricing`,
      customerEmail: user.email,
    });

    return json({ ok: true, url: checkout.checkoutUrl, checkoutId: checkout.checkoutId });
  } catch (error) {
    if (error instanceof Error && 'code' in error) {
      return json({ error: describeAtaiError(error) }, 503);
    }
    return apiError(error);
  }
}
