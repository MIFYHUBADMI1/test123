import { apiError, json, readJson } from '@/lib/api';
import { currentUser } from '@/lib/auth';
import { getStore } from '@/lib/store';
import { TABLES } from '@/lib/tables';
import { getWaitlistById } from '@/lib/repo';
import { toBool, ValidationError } from '@/lib/validation';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await currentUser();
    if (!user) return json({ error: 'Sign in required.' }, 401);

    const signup = await getStore().get(TABLES.signup, id);
    if (!signup) return json({ error: 'Signup not found.' }, 404);
    const waitlist = await getWaitlistById(String(signup.waitlistId));
    if (!waitlist) return json({ error: 'Waitlist not found.' }, 404);
    if (waitlist.ownerId !== user.id && user.role !== 'admin') {
      return json({ error: 'You do not have access to this signup.' }, 403);
    }

    const body = await readJson(request);
    const updates: Record<string, unknown> = {};
    if (body.status !== undefined) {
      const status = String(body.status);
      if (!['active', 'bounced', 'unsubscribed'].includes(status)) {
        throw new ValidationError('Unknown signup status.');
      }
      updates.status = status;
    }
    if (body.accessGranted !== undefined) updates.accessGranted = toBool(body.accessGranted);
    if (Object.keys(updates).length === 0) throw new ValidationError('Nothing to update.');

    const row = await getStore().update(TABLES.signup, id, updates);
    return json({ ok: true, signup: row });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await currentUser();
    if (!user) return json({ error: 'Sign in required.' }, 401);
    const signup = await getStore().get(TABLES.signup, id);
    if (!signup) return json({ error: 'Signup not found.' }, 404);
    const waitlist = await getWaitlistById(String(signup.waitlistId));
    if (!waitlist || (waitlist.ownerId !== user.id && user.role !== 'admin')) {
      return json({ error: 'You do not have access to this signup.' }, 403);
    }
    await getStore().remove(TABLES.signup, id);
    return json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
