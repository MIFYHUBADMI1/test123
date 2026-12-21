import { siteUrl } from './config';

export const waitlistPath = (slug: string) => `/w/${slug}`;

export const waitlistUrl = (slug: string) => `${siteUrl()}${waitlistPath(slug)}`;

export const referralUrl = (slug: string, code: string) => `${siteUrl()}${waitlistPath(slug)}?ref=${code}`;

export const shareTargets = (title: string, url: string) => ({
  x: `https://twitter.com/intent/tweet?text=${encodeURIComponent(`Join the ${title} waitlist`)}&url=${encodeURIComponent(url)}`,
  linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
  email: `mailto:?subject=${encodeURIComponent(`Join the ${title} waitlist`)}&body=${encodeURIComponent(`I just joined the waitlist for ${title}. Join with my link: ${url}`)}`,
});
