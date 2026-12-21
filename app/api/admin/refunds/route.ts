import { apiError, json, readJson } from '@/lib/api';
import { adminUser } from '@/lib/admin';
import { logAdmin } from '@/lib/repo';
import { getStore } from '@/lib/store';
import { TABLES } from '@/lib/tables';
import { cleanText, optionalText, ValidationError } from '@/lib/validation';

export async function POST(request: Request) {
  try {
    const admin = await adminUser();
    if (!admin) return json({ error: 'Administrator access required.' }, 403);
    const body = await readJson(request);
    const paymentId = cleanText(body.paymentId, 120, 'Payment id');
    const amount = Number(body.amount);
    if (!Number.isFinite(amount) || amount < 0) throw new ValidationError('Amount must be 0 or more.');
    const row = await getStore().create(TABLES.refund, {
      paymentId,
      customerEmail: optionalText(body.customerEmail, 254, 'Customer email'),
      amount,
      currency: cleanText(body.currency, 8, 'Currency').toUpperCase(),
      reason: cleanText(body.reason, 400, 'Reason'),
      status: 'requested',
      note: optionalText(body.note, 400, 'Note'),
      createdAt: new Date().toISOString(),
      adminEmail: admin.email,
    });
    await logAdmin(admin, 'refund_requested', String(row.id), { paymentId, amount });
    return json({ ok: true, refund: row }, 201);
  } catch (error) {
    return apiError(error);
  }
}
