import { apiError, json, readJson } from '@/lib/api';
import { currentUser } from '@/lib/auth';
import { getSettings, listUserWaitlists, uniqueSlug, getWaitlistBySlug, toWaitlist } from '@/lib/repo';
import { planById } from '@/lib/plans';
import { getStore } from '@/lib/store';
import { TABLES } from '@/lib/tables';
import { track } from '@/lib/atai';
import {
  cleanColor,
  cleanMultiline,
  cleanText,
  optionalDate,
  optionalText,
  safeHttpUrl,
  slugify,
  toBool,
  ValidationError,
} from '@/lib/validation';

export async function GET() {
  const user = await currentUser();
  if (!user) return json({ error: 'Sign in required.' }, 401);
  return json({ waitlists: await listUserWaitlists(user.id) });
}

export async function POST(request: Request) {
  try {
    const user = await currentUser();
    if (!user) return json({ error: 'Sign in required.' }, 401);

    const settings = await getSettings();
    const plan = planById(settings.plans, user.plan);
    const owned = await listUserWaitlists(user.id);
    if (owned.length >= plan.maxWaitlists) {
      return json(
        {
          error: `The ${plan.name} plan covers ${plan.maxWaitlists} waitlist${
            plan.maxWaitlists === 1 ? '' : 's'
          }. Upgrade to add another.`,
        },
        409,
      );
    }

    const body = await readJson(request);
    const title = cleanText(body.title, 120, 'Title');
    const productName = cleanText(body.productName, 120, 'Product name');
    const description = cleanMultiline(body.description, 2000, 'Description');
    const productUrl = safeHttpUrl(body.productUrl);
    if (body.productUrl && !productUrl) throw new ValidationError('Product URL must be a valid http(s) address.');
    const widgetColor = cleanColor(body.widgetColor);
    const widgetText = optionalText(body.widgetText, 40, 'Button label');
    const launchAt = optionalDate(body.launchAt);

    let base = slugify(title);
    if (await getWaitlistBySlug(base)) base = await uniqueSlug(base);

    const row = await getStore().create(TABLES.waitlist, {
      ownerId: user.id,
      slug: base,
      title,
      description,
      productName,
      productUrl,
      widgetColor,
      widgetText,
      isActive: body.isActive === undefined ? true : toBool(body.isActive),
      launchAt,
      launchedAt: null,
      createdAt: new Date().toISOString(),
      signupCount: 0,
      referralCount: 0,
    });

    await track('waitlist_created', { userId: user.id, properties: { slug: base } });
    return json({ ok: true, waitlist: toWaitlist(row) }, 201);
  } catch (error) {
    return apiError(error);
  }
}
