import { adminUser } from '@/lib/admin';
import { findUserById } from '@/lib/auth';
import { getStore } from '@/lib/store';
import { TABLES } from '@/lib/tables';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await adminUser();
  if (!admin) return new Response('Administrator access required.', { status: 403 });
  const { id } = await params;
  const user = await findUserById(id);
  if (!user) return new Response('User not found.', { status: 404 });

  const store = getStore();
  const [waitlists, signups, referrals, sessions] = await Promise.all([
    store.list(TABLES.waitlist, { ownerId: id }),
    store.list(TABLES.signup, { userId: id }),
    store.list(TABLES.referral, { referrerId: id }),
    store.list(TABLES.session, { userId: id }),
  ]);

  const payload = {
    exportedAt: new Date().toISOString(),
    user: { ...user, passwordHash: undefined },
    waitlists,
    signups,
    referrals,
    sessions: sessions.map((session) => ({ ...session, tokenHash: undefined })),
  };

  return new Response(JSON.stringify(payload, null, 2), {
    headers: {
      'Content-Type': 'application/json',
      'Content-Disposition': `attachment; filename="user-${id}.json"`,
      'Cache-Control': 'no-store',
    },
  });
}
