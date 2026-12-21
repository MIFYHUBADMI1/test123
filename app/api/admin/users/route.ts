import { apiError, json, readJson } from '@/lib/api';
import { adminUser } from '@/lib/admin';
import { createUser } from '@/lib/auth';
import { logAdmin } from '@/lib/repo';
import { cleanEmail, cleanName, cleanPassword } from '@/lib/validation';

export async function POST(request: Request) {
  try {
    const admin = await adminUser();
    if (!admin) return json({ error: 'Administrator access required.' }, 403);

    const body = await readJson(request);
    const role = body.role === 'admin' ? 'admin' : 'user';
    const plan = ['free', 'pro', 'business'].includes(String(body.plan)) ? String(body.plan) : 'free';
    const user = await createUser({
      email: cleanEmail(body.email),
      name: cleanName(body.name),
      password: cleanPassword(body.password),
      role,
      plan,
    });

    await logAdmin(admin, 'user_created', user.id, { email: user.email, role, plan });
    return json({ ok: true, user: { id: user.id, email: user.email, role: user.role } }, 201);
  } catch (error) {
    return apiError(error);
  }
}
