import { apiError, json, readJson } from '@/lib/api';
import { adminUser } from '@/lib/admin';
import { logAdmin } from '@/lib/repo';
import { getStore } from '@/lib/store';
import { TABLES } from '@/lib/tables';
import { ValidationError } from '@/lib/validation';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await adminUser();
    if (!admin) return json({ error: 'Administrator access required.' }, 403);
    const { id } = await params;
    const body = await readJson(request);
    const status = String(body.status ?? '');
    if (!['new', 'read', 'closed'].includes(status)) throw new ValidationError('Unknown message status.');
    await getStore().update(TABLES.message, id, { status });
    await logAdmin(admin, 'message_status', id, { status });
    return json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await adminUser();
    if (!admin) return json({ error: 'Administrator access required.' }, 403);
    const { id } = await params;
    await getStore().remove(TABLES.message, id);
    await logAdmin(admin, 'message_deleted', id, null);
    return json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
