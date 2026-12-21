import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/config';
import { listAllWaitlists } from '@/lib/repo';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const now = new Date();
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: `${base}/pricing`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${base}/explore`, lastModified: now, changeFrequency: 'daily', priority: 0.8 },
    { url: `${base}/signup`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${base}/login`, lastModified: now, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${base}/contact`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${base}/terms`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${base}/privacy`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
  ];

  try {
    const waitlists = await listAllWaitlists(500);
    const waitlistRoutes: MetadataRoute.Sitemap = waitlists.map((waitlist) => ({
      url: `${base}/w/${waitlist.slug}`,
      lastModified: new Date(waitlist.createdAt),
      changeFrequency: 'weekly',
      priority: 0.7,
    }));
    return [...staticRoutes, ...waitlistRoutes];
  } catch {
    return staticRoutes;
  }
}
