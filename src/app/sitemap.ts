import type { MetadataRoute } from 'next';
import { SITE_PAGES, siteUrl } from '@/content/site';

export default function sitemap(): MetadataRoute.Sitemap {
  return SITE_PAGES.map((p) => ({ url: `${siteUrl()}${p}` }));
}
