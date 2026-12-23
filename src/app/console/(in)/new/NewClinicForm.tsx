'use client';

import { useState } from 'react';
import { ActionForm, Field } from '../../ui';
import { prepareClinicAction } from '../../actions';

export default function NewClinicForm({ states, cityState, lead }: { states: string[]; cityState: Record<string, string>; lead: { id: string; clinicName: string; city: string; ownerName: string; ownerPhone: string } | null }) {
  const [city, setCity] = useState(lead?.city ?? '');
  const [picked, setPicked] = useState('');
  const [prices, setPrices] = useState<'starter' | 'paste' | 'none'>('starter');
  const known = cityState[city.trim().toLowerCase()] ?? '';
  return (
    <ActionForm action={prepareClinicAction} submit="Create clinic" busy="Creating…" hideOnLink>
      {lead ? <input type="hidden" name="leadId" value={lead.id} /> : null}
      <Field name="clinicName" label="Clinic name" defaultValue={lead?.clinicName} maxLength={80} autoComplete="off" autoFocus />
      <Field name="city" label="City" value={city} onChange={(e) => setCity(e.target.value)} maxLength={60} autoComplete="off" />
      <Field name="state" label="State">
        {(p) => (
          <select {...p} value={picked || known} onChange={(e) => setPicked(e.target.value)}>
            <option value="">Pick a state</option>
            {states.map((s) => <option key={s}>{s}</option>)}
          </select>
        )}
      </Field>
      <Field name="ownerName" label="Owner’s name" defaultValue={lead?.ownerName} maxLength={80} autoComplete="off" />
      <Field name="ownerPhone" label="Owner’s mobile" defaultValue={lead?.ownerPhone} inputMode="tel" autoComplete="off" hint="Only used to send them the link." />
      <fieldset>
        <legend>Price list</legend>
        {([['starter', 'Common dental treatments', 'About 40 treatments with no prices. The owner fills them in.'], ['paste', 'Paste the clinic’s own list', 'From Excel, in the order Chairside uses.'], ['none', 'Nothing yet', 'The owner starts from an empty list.']] as const).map(([v, l, h]) => (
          <label key={v} className="c-radio"><input type="radio" name="prices" value={v} checked={prices === v} onChange={() => setPrices(v)} /><span>{l}<span className="hint" style={{ display: 'block' }}>{h}</span></span></label>
        ))}
      </fieldset>
      {prices === 'paste' ? (
        <Field name="priceText" label="Paste the rows here" hint="Columns: Code, Name, Category, Price (₹), GST treatment, HSN/SAC, GST %">{(p) => <textarea {...p} spellCheck={false} />}</Field>
      ) : null}
    </ActionForm>
  );
}
