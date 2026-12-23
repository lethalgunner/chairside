import Link from 'next/link';
import HelpSearch from './HelpSearch';

export default function HelpNotFound() {
  return (
    <div className="help-hero">
      <h1>That help page isn’t here</h1>
      <p>It may have moved. Search for it, or go to <Link className="link" href="/help">all help topics</Link>.</p>
      <HelpSearch />
    </div>
  );
}
