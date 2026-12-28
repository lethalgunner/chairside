'use client';

import { useState } from 'react';

/** Something to read out or paste, with a Copy button that says it worked. */
export default function CopyText({ value, label }: { value: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <span className="copy-text">
      <strong className="mono">{value}</strong>
      <button type="button" className="secondary-btn" aria-label={`Copy ${label}`} onClick={() => void navigator.clipboard.writeText(value).then(() => { setDone(true); setTimeout(() => setDone(false), 2000); }).catch(() => undefined)}>{done ? 'Copied' : 'Copy'}</button>
      <span className="sr-only" role="status">{done ? `${label} copied` : ''}</span>
    </span>
  );
}
