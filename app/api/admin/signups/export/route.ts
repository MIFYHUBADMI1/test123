import { adminUser } from '@/lib/admin';
import { getStore } from '@/lib/store';
import { TABLES } from '@/lib/tables';

const escapeCell = (value: unknown) => {
  const text = String(value ?? '');
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

export async function GET() {
  const admin = await adminUser();
  if (!admin) return new Response('Administrator access required.', { status: 403 });

  const rows = await getStore().list(TABLES.signup, undefined, { sortBy: 'signedUpAt', sortDirection: 'desc' });
  const header = ['email', 'name', 'waitlist_id', 'signed_up_at', 'status', 'access_granted', 'referred_by'];
  const body = rows.map((row) =>
    [
      row.email,
      row.name ?? '',
      row.waitlistId ?? '',
      row.signedUpAt ?? '',
      row.status ?? '',
      row.accessGranted ? 'yes' : 'no',
      row.referredBy ?? '',
    ]
      .map(escapeCell)
      .join(','),
  );

  return new Response([header.join(','), ...body].join('\n'), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="signups-${new Date().toISOString().slice(0, 10)}.csv"`,
      'Cache-Control': 'no-store',
    },
  });
}
