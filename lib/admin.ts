import { currentUser } from './auth';
import type { UserRow } from './types';

/** Returns the signed-in administrator, or null. Admin routes never render partially. */
export async function adminUser(): Promise<UserRow | null> {
  const user = await currentUser();
  if (!user || user.role !== 'admin' || user.status !== 'active') return null;
  return user;
}
