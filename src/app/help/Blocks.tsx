import Link from 'next/link';
import { ALL_CAPABILITIES, CAPABILITY_LABEL, ROLE_CAPABILITIES, type Capability, type Role } from '@/domain/permissions';
import { parseInline, type Block } from '@/lib/help/parse';

function Text({ s }: { s: string }) {
  return (
    <>
      {parseInline(s).map((i, k) => {
        if (i.t === 'ui') return <strong key={k} className="ui-word">{i.text}</strong>;
        if (i.t === 'em') return <em key={k}>{i.text}</em>;
        if (i.t === 'code') return <code key={k}>{i.text}</code>;
        if (i.t === 'link') return <Link key={k} className="link" href={`/help/${i.href}`}>{i.text}</Link>;
        return <span key={k}>{i.text}</span>;
      })}
    </>
  );
}

const COLUMNS: { label: string; role: Role }[] = [
  { label: 'Owner', role: 'owner' },
  { label: 'Manager', role: 'branch_manager' },
  { label: 'Front desk', role: 'front_desk' },
  { label: 'Doctor', role: 'doctor' },
  { label: 'Assistant', role: 'assistant' },
  { label: 'Accountant', role: 'accountant' },
];

/** Straight from the rules the app enforces, so this table can't go out of date. */
function RoleTable() {
  return (
    <div className="tablewrap" tabIndex={0} role="group" aria-label="What each role can do, scrolls sideways">
      <table className="role-table">
        <thead>
          <tr>
            <th scope="col">Can</th>
            {COLUMNS.map((c) => <th key={c.role} scope="col">{c.label}</th>)}
          </tr>
        </thead>
        <tbody>
          {ALL_CAPABILITIES.map((cap: Capability) => (
            <tr key={cap}>
              <th scope="row">{CAPABILITY_LABEL[cap]}</th>
              {COLUMNS.map((c) => (
                <td key={c.role}>{ROLE_CAPABILITIES[c.role].includes(cap) ? <><span aria-hidden="true">✓</span><span className="sr-only">Yes</span></> : <span className="sr-only">No</span>}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        switch (b.t) {
          case 'h2':
            return <h2 key={i} id={b.id}>{b.text}</h2>;
          case 'p':
            return <p key={i}><Text s={b.text} /></p>;
          case 'ol':
            return <ol key={i}>{b.items.map((s, k) => <li key={k}><Text s={s} /></li>)}</ol>;
          case 'ul':
            return <ul key={i}>{b.items.map((s, k) => <li key={k}><Text s={s} /></li>)}</ul>;
          case 'tip':
            return <div key={i} className="help-tip"><Text s={b.text} /></div>;
          case 'warn':
            return <div key={i} className="help-warn" role="note" aria-label="Important"><Text s={b.text} /></div>;
          case 'roles':
            return <RoleTable key={i} />;
          case 'img':
            return (
              <figure key={i}>
                {/* Already sized WebP files; next/image would add a server step to a static page. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/help/img/${b.src}`} alt={b.alt} width={b.w} height={b.h} loading={i < 3 ? 'eager' : 'lazy'} />
                <figcaption>{b.alt}</figcaption>
              </figure>
            );
          case 'table':
            return (
              <div key={i} className="tablewrap">
                <table className="help-table">
                  <thead><tr>{b.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
                  <tbody>{b.rows.map((r, k) => <tr key={k}>{r.map((c, j) => <td key={j}><Text s={c} /></td>)}</tr>)}</tbody>
                </table>
              </div>
            );
        }
      })}
    </>
  );
}
