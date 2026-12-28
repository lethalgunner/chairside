/**
 * Workspace IDs (ADR-024). Pure.
 *
 * Six digits, said aloud as two threes: "CS 482 716". Digits, because they
 * survive a phone call in any Indian language and a phone keypad; random,
 * because numbering clinics 1, 2, 3 tells every clinic how many we have; and
 * the last one is a check digit (Damm), so any single wrong digit or two
 * swapped neighbours is caught instead of opening somebody else's clinic.
 *
 * Only the digits are stored. "CS-" is how we show them, so a new product name
 * would never touch the data. An ID says which workspace; it never proves who
 * is asking, and nothing may be unlocked with it alone.
 */
const DAMM = ['0317598642', '7092154863', '4206871359', '1750983426', '6123045978', '3674209581', '5869720134', '8945362017', '9438617205', '2581436790'];

export function checkDigit(digits: string): string {
  let c = 0;
  for (const d of digits) c = Number(DAMM[c]![Number(d)]);
  return String(c);
}

export function isWorkspaceCode(code: string): boolean {
  return /^[1-9]\d{5}$/.test(code) && checkDigit(code.slice(0, 5)) === code[5];
}

/** '482716' → 'CS-482-716' */
export function showWorkspaceId(code: string): string {
  return `CS-${code.slice(0, 3)}-${code.slice(3)}`;
}

/** What someone typed or read out → the six digits, or null if it isn't a possible ID. */
export function readWorkspaceId(typed: string): string | null {
  const t = typed.trim().toUpperCase().replace(/^CS/, '').replace(/[\s-]/g, '');
  return isWorkspaceCode(t) ? t : null;
}

/** True when it is meant as an ID, right or wrong, so a search can say "check the digits" rather than "nobody found". */
export function looksLikeWorkspaceId(typed: string): boolean {
  return /^(CS[\s-]*)?\d{3}[\s-]*\d{3}$/i.test(typed.trim());
}
