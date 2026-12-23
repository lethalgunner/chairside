import type { Metadata } from 'next';
import './console.css';

export const metadata: Metadata = { title: 'Chairside Admin', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default function ConsoleRoot({ children }: { children: React.ReactNode }) {
  return <div className="console">{children}</div>;
}
