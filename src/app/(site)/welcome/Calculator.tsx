'use client';

import { useState } from 'react';
import { SITE } from '@/content/site';

const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

/** The visitor's own numbers, multiplied. We add no average, no promise and no recovery rate. */
export default function Calculator() {
  const [missed, setMissed] = useState(2);
  const [value, setValue] = useState(1000);
  const [owed, setOwed] = useState(5000);
  const month = missed * value * 4 + owed;
  const own = Math.round(SITE.pricePerBranchYear / 12);
  const rows = [
    { id: 'c1', label: 'Treatments done but not billed, in a week', v: missed, set: setMissed, min: 0, max: 15, step: 1, show: String(missed) },
    { id: 'c2', label: 'What one of those is usually worth', v: value, set: setValue, min: 200, max: 10000, step: 100, show: inr(value) },
    { id: 'c3', label: 'Balances nobody follows up, in a month', v: owed, set: setOwed, min: 0, max: 100000, step: 1000, show: inr(owed) },
  ];
  return (
    <div className="s-calc">
      <div>
        {rows.map((r) => (
          <div className="row2" key={r.id}><label htmlFor={r.id}>{r.label}</label><output htmlFor={r.id}>{r.show}</output><input id={r.id} type="range" min={r.min} max={r.max} step={r.step} value={r.v} onChange={(e) => r.set(Number(e.target.value))} aria-valuetext={r.show} /></div>
        ))}
      </div>
      <div className="s-sum" aria-live="polite">
        <div>By your numbers, each month</div>
        <div className="big">{inr(month)}</div>
        <p>slips away. Chairside costs {inr(own)} a month for a branch, paid yearly.</p>
      </div>
    </div>
  );
}
