import { currentUser } from '@/lib/auth';
import { getWaitlistById, listSignups } from '@/lib/repo';

const escapeCell = (value: unknown) => {
  const text = String(value ?? '');
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await currentUser();
  if (!user) return new Response('Sign in required.', { status: 401 });
  const waitlist = await getWaitlistById(id);
  if (!waitlist) return new Response('Waitlist not found.', { status: 404 });
  if (waitlist.ownerId !== user.id && user.role !== 'admin') {
    return new Response('Forbidden.', { status: 403 });
  }

  const signups = await listSignups(id, { status: 'all', limit: 100000 });
  const header = ['email', 'name', 'signed_up_at', 'status', 'verified', 'access_granted', 'referred_by'];
  const rows = signups.map((signup) =>
    [
      signup.email,
      signup.name ?? '',
      signup.signedUpAt,
      signup.status,
      signup.isVerified ? 'yes' : 'no',
      signup.accessGranted ? 'yes' : 'no',
      signup.referredBy ?? '',
    ]
      .map(escapeCell)
      .join(','),
  );
  const csv = [header.join(','), ...rows].join('\n');

  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${waitlist.slug}-signups.csv"`,
      'Cache-Control': 'no-store',
    },
  });
}
