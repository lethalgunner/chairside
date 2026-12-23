/** What every console action answers with, and small things both sides need. */
export interface LinkOut {
  title: string;
  url: string;
  note: string;
  /** 10-digit mobile to open WhatsApp at; null opens WhatsApp to pick someone. */
  phone: string | null;
  message: string;
}
export type ConsoleResult =
  | { ok: true; message?: string; link?: LinkOut; goto?: string; codes?: string[]; secret?: { qr: { size: number; d: string }; text: string } }
  | { ok: false; error?: string; fieldErrors?: Record<string, string>; confirmField?: string; signedOut?: boolean };

export function waLink(phone: string | null, message: string): string {
  return `https://wa.me/${phone ? `91${phone}` : ''}?text=${encodeURIComponent(message)}`;
}
