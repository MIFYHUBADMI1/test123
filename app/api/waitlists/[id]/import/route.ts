import { apiError, json, readJson } from '@/lib/api';
import { currentUser } from '@/lib/auth';
import { countSignups, FULL_SCAN, getSettings, getWaitlistById } from '@/lib/repo';
import { getStore } from '@/lib/store';
import { TABLES } from '@/lib/tables';
import { planById } from '@/lib/plans';
import { cleanEmail, optionalText, ValidationError } from '@/lib/validation';
import { track } from '@/lib/atai';

const MAX_ROWS = 5000;

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await currentUser();
    if (!user) return json({ error: 'Sign in required.' }, 401);

    const { id } = await params;
    const waitlist = await getWaitlistById(id);
    if (!waitlist) return json({ error: 'Waitlist not found.' }, 404);
    if (waitlist.ownerId !== user.id && user.role !== 'admin') {
      return json({ error: 'You do not have access to this waitlist.' }, 403);
    }

    const body = await readJson(request);
    const rawRows = Array.isArray(body.rows) ? body.rows : [];
    if (rawRows.length === 0) throw new ValidationError('Add at least one row.');
    if (rawRows.length > MAX_ROWS) {
      throw new ValidationError(`Import up to ${MAX_ROWS.toLocaleString('en-US')} rows at a time.`);
    }

    const store = getStore();
    const settings = await getSettings();
    const owner = await store.get(TABLES.user, waitlist.ownerId);
    const plan = planById(settings.plans, String(owner?.plan ?? 'free'));

    const existing = await store.list(TABLES.signup, { waitlistId: waitlist.id }, { limit: FULL_SCAN });
    const seen = new Set(existing.map((row) => String(row.email ?? '').toLowerCase()));
    let duplicates = 0;
    let invalid = 0;
    const accepted: Array<{ email: string; name: string | null }> = [];

    for (const raw of rawRows) {
      let email: string;
      try {
        email = cleanEmail((raw as { email?: unknown })?.email);
      } catch {
        invalid += 1;
        continue;
      }
      const key = email.toLowerCase();
      if (seen.has(key)) {
        duplicates += 1;
        continue;
      }
      seen.add(key);
      let name: string | null = null;
      try {
        name = optionalText((raw as { name?: unknown })?.name, 80, 'Name');
      } catch {
        name = null;
      }
      accepted.push({ email, name });
    }

    const room = plan.maxSignups - existing.length;
    if (room <= 0) {
      return json(
        {
          error: `This waitlist has reached the ${plan.name} plan limit of ${plan.maxSignups.toLocaleString('en-US')} signups.`,
        },
        409,
      );
    }

    const toCreate = accepted.slice(0, room);
    const overflow = accepted.length - toCreate.length;
    const now = new Date().toISOString();
    for (const row of toCreate) {
      await store.create(TABLES.signup, {
        waitlistId: waitlist.id,
        userId: null,
        email: row.email,
        name: row.name,
        referredBy: null,
        signedUpAt: now,
        isVerified: false,
        status: 'active',
        accessGranted: false,
      });
    }

    await store.update(TABLES.waitlist, waitlist.id, { signupCount: await countSignups(waitlist.id) });
    await track('signups_imported', {
      userId: user.id,
      properties: { waitlist: waitlist.slug, imported: toCreate.length },
    });

    return json({ ok: true, imported: toCreate.length, duplicates, invalid, overflow });
  } catch (error) {
    return apiError(error);
  }
}
