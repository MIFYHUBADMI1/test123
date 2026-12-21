export const BRAND = 'waitelisted';

export const TAGLINE = 'Build your audience before you build the launch.';

export const siteUrl = (): string => {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (raw) return raw.replace(/\/$/, '');
  return 'http://localhost:12000';
};

export const adminSeed = () => ({
  email: process.env.ADMIN_EMAIL?.trim().toLowerCase() ?? '',
  password: process.env.ADMIN_PASSWORD ?? '',
});

export const isProduction = () => process.env.NODE_ENV === 'production';

export const MAX_WAITLIST_TITLE = 120;
export const MAX_WAITLIST_DESCRIPTION = 2000;
export const MAX_NAME = 80;
export const MAX_EMAIL = 254;
export const MIN_PASSWORD = 8;
