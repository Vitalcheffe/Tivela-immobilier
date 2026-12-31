import { createHmac, timingSafeEqual } from 'node:crypto';

export function verifyTwilioSignature(input: {
  url: string;
  params: Record<string, string>;
  header: string | null;
  token: string | undefined;
}): boolean {
  if (!input.token || !input.header) return false;
  const data =
    input.url +
    Object.keys(input.params)
      .sort()
      .map((key) => key + input.params[key])
      .join('');
  const expected = createHmac('sha1', input.token).update(data, 'utf8').digest('base64');
  const a = Buffer.from(input.header);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
