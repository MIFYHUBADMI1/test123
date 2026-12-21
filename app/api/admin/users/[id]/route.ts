import { apiError, json, readJson } from '@/lib/api';
import { adminUser } from '@/lib/admin';
import { getStore } from '@/lib/store';
import { TABLES } from '@/lib/tables';
import { logAdmin } from '@/lib/repo';
import { toUser } from '@/lib/auth';
import { ValidationError } from '@/lib/validation';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await adminUser();
    if (!admin) return json({ error: 'Administrator access required.' }, 403);

    const { id } = await params;
    const store = getStore();
    const row = await store.get(TABLES.user, id);
    const target = toUser(row);
    if (!target) return json({ error: 'User not found.' }, 404);

    const body = await readJson(request);
    const action = String(body.action ?? '');
    const updates: Record<string, unknown> = {};

    switch (action) {
      case 'suspend':
        if (target.id === admin.id) throw new ValidationError('You cannot suspend your own account.');
        updates.status = 'suspended';
        break;
      case 'activate':
        updates.status = 'active';
        break;
      case 'promote':
        updates.role = 'admin';
        break;
      case 'demote':
        if (target.id === admin.id) throw new ValidationError('You cannot remove your own admin role.');
        updates.role = 'user';
        break;
      case 'reset-plan':
        updates.plan = 'free';
        break;
      default:
        throw new ValidationError('Unknown action.');
    }

    await store.update(TABLES.user, id, updates);
    await logAdmin(admin, `user_${action.replace('-', '_')}`, id, { email: target.email });

    if (action === 'suspend') {
      const sessions = await store.list(TABLES.session, { userId: id });
      await Promise.all(sessions.map((session) => store.remove(TABLES.session, String(session.id))));
    }

    return json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
