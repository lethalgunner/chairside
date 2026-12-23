'use client';

import { useState } from 'react';
import { formatINR, type Paise } from '@/domain/money';
import { computeInvoice, type TaxCategory } from '@/domain/tax';
import { amountInWords } from '@/domain/words';

/** Uses the same arithmetic as a real bill (domain/tax.ts), so what a visitor sees is what a clinic gets. */
const ITEMS: { id: string; name: string; rupees: number; cat: TaxCategory; hsn: string; bp: number; on: boolean }[] = [
  { id: 'rct', name: 'Root canal, molar', rupees: 6500, cat: 'exempt_healthcare', hsn: '9993', bp: 0, on: true },
  { id: 'crown', name: 'Zirconia crown', rupees: 11000, cat: 'goods_prosthetic', hsn: '9021', bp: 500, on: true },
  { id: 'clean', name: 'Scaling and polishing', rupees: 1500, cat: 'exempt_healthcare', hsn: '9993', bp: 0, on: false },
  { id: 'white', name: 'Teeth whitening', rupees: 9000, cat: 'cosmetic_service', hsn: '9997', bp: 1800, on: false },
];

export default function TryABill() {
  const [on, setOn] = useState<Record<string, boolean>>(Object.fromEntries(ITEMS.map((i) => [i.id, i.on])));
  const picked = ITEMS.filter((i) => on[i.id]);
  const bill = picked.length
    ? computeInvoice(picked.map((i) => ({ description: i.name, quantity: 1, unitPricePaise: (i.rupees * 100) as Paise, taxCategory: i.cat, hsnSacCode: i.hsn, gstRateBp: i.bp })), { gstRegistered: true, placeOfSupplyState: 'Maharashtra' }, 'Maharashtra')
    : null;
  return (
    <div className="s-bill">
      <div className="s-pick" role="group" aria-label="Pick treatments">
        <p>Try it: tick what was done</p>
        {ITEMS.map((i) => (
          <label key={i.id}><input type="checkbox" checked={!!on[i.id]} onChange={(e) => setOn((x) => ({ ...x, [i.id]: e.target.checked }))} />{i.name}<span>{formatINR((i.rupees * 100) as Paise, { paise: false })}</span></label>
        ))}
      </div>
      <div className="s-slip" aria-live="polite">
        {bill ? (
          <>
            <table>
              <thead><tr><th scope="col">Treatment</th><th scope="col" className="num">GST</th><th scope="col" className="num">Amount</th></tr></thead>
              <tbody>
                {bill.lines.map((l) => (
                  <tr key={l.lineNumber}><td>{l.description}<div className="t">{l.isExempt ? 'Healthcare, no GST' : `${l.gstRateBp / 100}% GST`}</div></td><td className="num">{l.isExempt ? 'None' : formatINR((l.cgstPaise + l.sgstPaise) as Paise)}</td><td className="num">{formatINR(l.lineTotalPaise)}</td></tr>
                ))}
                <tr className="tot"><td colSpan={2}>Total</td><td className="num">{formatINR(bill.totalPaise)}</td></tr>
              </tbody>
            </table>
            <p className="t">{amountInWords(bill.totalPaise)}</p>
          </>
        ) : <p className="t">Tick a treatment to start the bill.</p>}
      </div>
    </div>
  );
}
