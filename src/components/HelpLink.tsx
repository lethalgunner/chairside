'use client';

import { usePathname } from 'next/navigation';
import { helpForPath } from '@/domain/help';
import './help-link.css';

/** The "?" at the top of every screen. Opens in a new tab, so a half-filled form is never lost. */
export default function HelpLink() {
  const slug = helpForPath(usePathname());
  return (
    <a className="help-q" href={slug ? `/help/${slug}` : '/help'} target="_blank" rel="noopener" aria-label="Help with this screen (opens in a new tab)" title="Help with this screen">
      <span aria-hidden="true">?</span>
    </a>
  );
}
