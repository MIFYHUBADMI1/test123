import { apiError, json, readJson, requestIp } from '@/lib/api';
import { getWaitlistBySlug, joinWaitlist, getSettings } from '@/lib/repo';
import { currentUser } from '@/lib/auth';
import { planById } from '@/lib/plans';
import { cleanEmail, cleanName, optionalText, ValidationError } from '@/lib/validation';
import { rateLimit } from '@/lib/rate-limit';
import { referralUrl } from '@/lib/links';
import { ensureVisitorId } from '@/lib/visitor';
import { getStore } from '@/lib/store';
import { TABLES } from '@/lib/tables';

export async function POST(request: Request) {
  try {
    const limit = rateLimit(`join:${requestIp(request)}`, 20, 60_000);
    if (!limit.ok) return json({ error: 'Too many signups from this address. Try again shortly.' }, 429);

    const body = await readJson(request);
    const slug = String(body.slug ?? '').trim();
    if (!slug) throw new ValidationError('Missing waitlist.');

    const waitlist = await getWaitlistBySlug(slug);
    if (!waitlist) return json({ error: 'That waitlist does not exist.' }, 404);
    if (!waitlist.isActive) return json({ error: 'This waitlist is closed to new signups.' }, 409);

    const settings = await getSettings();
    const viewer = await currentUser();
    const owner = await getStore().get(TABLES.user, waitlist.ownerId);
    const plan = planById(settings.plans, String(owner?.plan ?? 'free'));
    if (waitlist.signupCount >= plan.maxSignups) {
      return json(
        {
          error: `This waitlist has reached the ${plan.name} plan limit of ${plan.maxSignups.toLocaleString('en-US')} signups.`,
        },
        409,
      );
    }

    const email = cleanEmail(body.email);
    const name = optionalText(body.name, 80, 'Name');
    const refRaw = typeof body.ref === 'string' ? body.ref.trim().toUpperCase() : '';
    const referredByCode = /^[A-Z0-9]{6,12}$/.test(refRaw) ? refRaw : null;

    const visitorId = await ensureVisitorId();
    const result = await joinWaitlist({
      waitlist,
      email,
      name,
      referredByCode,
      userId: viewer?.id ?? null,
      visitorId,
    });

    const shareUrl = result.referralCode
      ? referralUrl(waitlist.slug, result.referralCode)
      : `${new URL(request.url).origin}/w/${waitlist.slug}`;

    return json({
      ok: true,
      position: result.position,
      alreadySignedUp: result.alreadySignedUp,
      emailSent: result.emailSent,
      emailError: result.emailError,
      emailSkipped: result.emailSkipped,
      emailNote: result.emailNote,
      referralCount: result.referralCount,
      milestone: result.milestone,
      accessGranted: result.accessGranted,
      shareUrl,
    });
  } catch (error) {
    return apiError(error);
  }
}
