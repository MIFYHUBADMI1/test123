import { apiError, json, readJson } from '@/lib/api';
import { adminUser } from '@/lib/admin';
import { getSettings, logAdmin, saveSettings } from '@/lib/repo';
import { cleanMultiline } from '@/lib/validation';

export async function POST(request: Request) {
  try {
    const admin = await adminUser();
    if (!admin) return json({ error: 'Administrator access required.' }, 403);
    const body = await readJson(request);
    const current = await getSettings();
    const terms = cleanMultiline(body.terms, 20000, 'Terms');
    const privacy = cleanMultiline(body.privacy, 20000, 'Privacy policy');
    await saveSettings({
      legal: { terms, privacy, updatedAt: new Date().toISOString() },
    });
    await logAdmin(admin, 'legal_updated', 'site', { previousUpdatedAt: current.legal.updatedAt });
    return json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
