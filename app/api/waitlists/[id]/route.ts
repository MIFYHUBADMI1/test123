import { apiError, json, readJson } from '@/lib/api';
import { currentUser } from '@/lib/auth';
import { getWaitlistById, toWaitlist } from '@/lib/repo';
import { getStore } from '@/lib/store';
import { TABLES } from '@/lib/tables';
import { logAdmin } from '@/lib/repo';
import {
  cleanColor,
  cleanMultiline,
  cleanText,
  optionalDate,
  optionalText,
  safeHttpUrl,
  toBool,
  ValidationError,
} from '@/lib/validation';

async function authorize(id: string) {
  const user = await currentUser();
  if (!user) return { error: json({ error: 'Sign in required.' }, 401) };
  const waitlist = await getWaitlistById(id);
  if (!waitlist) return { error: json({ error: 'Waitlist not found.' }, 404) };
  if (waitlist.ownerId !== user.id && user.role !== 'admin') {
    return { error: json({ error: 'You do not have access to this waitlist.' }, 403) };
  }
  return { user, waitlist };
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const auth = await authorize(id);
    if ('error' in auth) return auth.error;

    const body = await readJson(request);
    const updates: Record<string, unknown> = {};
    if (body.title !== undefined) updates.title = cleanText(body.title, 120, 'Title');
    if (body.productName !== undefined) updates.productName = cleanText(body.productName, 120, 'Product name');
    if (body.description !== undefined) updates.description = cleanMultiline(body.description, 2000, 'Description');
    if (body.productUrl !== undefined) {
      const url = safeHttpUrl(body.productUrl);
      if (body.productUrl && !url) throw new ValidationError('Product URL must be a valid http(s) address.');
      updates.productUrl = url;
    }
    if (body.widgetColor !== undefined) updates.widgetColor = cleanColor(body.widgetColor);
    if (body.widgetText !== undefined) updates.widgetText = optionalText(body.widgetText, 40, 'Button label');
    if (body.isActive !== undefined) updates.isActive = toBool(body.isActive);
    if (body.launchAt !== undefined) updates.launchAt = optionalDate(body.launchAt);

    if (Object.keys(updates).length === 0) throw new ValidationError('Nothing to update.');
    const row = await getStore().update(TABLES.waitlist, id, updates);
    return json({ ok: true, waitlist: toWaitlist(row) });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const auth = await authorize(id);
    if ('error' in auth) return auth.error;
    const store = getStore();
    const [signups, referrals] = await Promise.all([
      store.list(TABLES.signup, { waitlistId: id }),
      store.list(TABLES.referral, { waitlistId: id }),
    ]);
    await Promise.all([
      ...signups.map((row) => store.remove(TABLES.signup, String(row.id))),
      ...referrals.map((row) => store.remove(TABLES.referral, String(row.id))),
    ]);
    await store.remove(TABLES.waitlist, id);
    if (auth.user.role === 'admin' && auth.user.id !== auth.waitlist.ownerId) {
      await logAdmin(auth.user, 'waitlist_deleted', id, { title: auth.waitlist.title });
    }
    return json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
