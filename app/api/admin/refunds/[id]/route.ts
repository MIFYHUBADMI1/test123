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
    if (!['requested', 'approved', 'refunded', 'declined'].includes(status)) {
      throw new ValidationError('Unknown refund status.');
    }
    await getStore().update(TABLES.refund, id, { status });
    await logAdmin(admin, `refund_${status}`, id, null);
    return json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
