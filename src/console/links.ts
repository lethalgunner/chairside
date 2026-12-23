import 'server-only';
import { headers } from 'next/headers';
import { appBaseUrl } from '@/lib/nav/base-url';

/** The address clinics use, for links made on the admin address. */
export async function clinicBaseUrl(): Promise<string> {
  if (!process.env.APP_URL && process.env.ADMIN_HOST) {
    const host = ((await headers()).get('host') ?? '').toLowerCase().split(':')[0];
    if (host === process.env.ADMIN_HOST.toLowerCase() && process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  return appBaseUrl();
}
