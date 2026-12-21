import { NextResponse } from 'next/server';
import { getStore } from '@/lib/store';
import { TABLES } from '@/lib/tables';
import { getWaitlistById, toSignup } from '@/lib/repo';
import { parseVerificationToken, verificationMatches } from '@/lib/verify';
import { track } from '@/lib/atai';
import { siteUrl } from '@/lib/config';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const parsed = parseVerificationToken(url.searchParams.get('token') ?? '');
  if (!parsed) return NextResponse.redirect(`${siteUrl()}/?verified=invalid`);

  const signup = toSignup(await getStore().get(TABLES.signup, parsed.signupId));
  if (!signup) return NextResponse.redirect(`${siteUrl()}/?verified=invalid`);

  const waitlist = await getWaitlistById(signup.waitlistId);
  if (!waitlist || !verificationMatches(waitlist.id, signup.id, parsed.signature)) {
    return NextResponse.redirect(`${siteUrl()}/?verified=invalid`);
  }

  if (!signup.isVerified) {
    await getStore().update(TABLES.signup, signup.id, { isVerified: true });
    await track('signup_verified', {
      properties: { waitlistId: waitlist.id, signupId: signup.id },
    });
  }

  return NextResponse.redirect(`${siteUrl()}/w/${waitlist.slug}?verified=1`);
}
