import type { MetadataRoute } from 'next';
import { SITE_PAGES, siteIndexed, siteUrl } from '@/content/site';

/** Closed to search engines until the website has its own address (SITE_HOST). The app itself is never listed. */
export default function robots(): MetadataRoute.Robots {
  if (!siteIndexed()) return { rules: { userAgent: '*', disallow: '/' } };
  return { rules: { userAgent: '*', allow: [...SITE_PAGES, '/help', '/site/'], disallow: '/' }, sitemap: `${siteUrl()}/sitemap.xml` };
}
