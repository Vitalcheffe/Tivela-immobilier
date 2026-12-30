import { createHmac, timingSafeEqual } from 'node:crypto';

/** Signature Meta obligatoire. Sans secret configuré, le webhook refuse. */
export function verifyWhatsAppSignature(raw: string, header: string | null, secret: string | undefined): boolean {
  if (!secret) return false;
  if (!header?.startsWith('sha256=')) return false;
  const expected = createHmac('sha256', secret).update(raw, 'utf8').digest('hex');
  const given = header.slice(7);
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
