import { apiError, json } from '@/lib/api';
import { currentUser } from '@/lib/auth';
import { getWaitlistById, grantEarlyAccess } from '@/lib/repo';

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await currentUser();
    if (!user) return json({ error: 'Sign in required.' }, 401);
    const waitlist = await getWaitlistById(id);
    if (!waitlist) return json({ error: 'Waitlist not found.' }, 404);
    if (waitlist.ownerId !== user.id && user.role !== 'admin') {
      return json({ error: 'You do not have access to this waitlist.' }, 403);
    }
    const result = await grantEarlyAccess(waitlist);
    return json({ ok: true, ...result });
  } catch (error) {
    return apiError(error);
  }
}
