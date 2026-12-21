import { apiError, json, readJson } from '@/lib/api';
import { adminUser } from '@/lib/admin';
import { getWaitlistById, logAdmin } from '@/lib/repo';
import { getStore } from '@/lib/store';
import { TABLES } from '@/lib/tables';
import { toBool, ValidationError } from '@/lib/validation';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await adminUser();
    if (!admin) return json({ error: 'Administrator access required.' }, 403);
    const { id } = await params;
    const waitlist = await getWaitlistById(id);
    if (!waitlist) return json({ error: 'Waitlist not found.' }, 404);

    const body = await readJson(request);
    if (body.isActive === undefined) throw new ValidationError('Nothing to update.');
    const isActive = toBool(body.isActive);
    await getStore().update(TABLES.waitlist, id, { isActive });
    await logAdmin(admin, isActive ? 'waitlist_opened' : 'waitlist_paused', id, { title: waitlist.title });
    return json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
