import { json } from '@/lib/api';
import { signOut } from '@/lib/auth';

export async function POST() {
  await signOut();
  return json({ ok: true });
}
