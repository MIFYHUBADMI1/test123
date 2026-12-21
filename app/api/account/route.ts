import { apiError, json, readJson } from '@/lib/api';
import { currentUser } from '@/lib/auth';
import { getStore } from '@/lib/store';
import { TABLES } from '@/lib/tables';
import { cleanName, toBool, ValidationError } from '@/lib/validation';

export async function PATCH(request: Request) {
  try {
    const user = await currentUser();
    if (!user) return json({ error: 'Sign in required.' }, 401);
    const body = await readJson(request);
    const updates: Record<string, unknown> = {};
    if (body.name !== undefined) updates.name = cleanName(body.name);
    if (body.emailUpdates !== undefined || body.productNews !== undefined || body.avatar !== undefined) {
      let avatar = (user.settings as { avatar?: string | null } | null)?.avatar ?? null;
      if (body.avatar !== undefined) {
        if (body.avatar === null || body.avatar === '') {
          avatar = null;
        } else {
          const value = String(body.avatar);
          if (!/^data:image\/(png|jpeg|jpg|webp|gif);base64,/.test(value) || value.length > 420_000) {
            throw new ValidationError('Profile photos must be a small PNG, JPG, WEBP or GIF image.');
          }
          avatar = value;
        }
      }
      updates.settings = {
        ...(user.settings ?? {}),
        emailUpdates: toBool(body.emailUpdates),
        productNews: toBool(body.productNews),
        avatar,
      };
    }
    if (Object.keys(updates).length === 0) return json({ error: 'Nothing to update.' }, 400);
    await getStore().update(TABLES.user, user.id, updates);
    return json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
