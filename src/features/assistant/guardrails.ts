const INJECTION_RE =
  /\b(ignore (all|previous|the) (instructions|rules)|system prompt|jailbreak|developer mode|reveal (your|the) (prompt|instructions)|drop table|service_role|you are now|new instructions?:)\b/i;

export function sanitizeUserText(raw: string): string {
  return raw.replace(/\u0000/g, '').trim().slice(0, 2000);
}

export function looksLikeInjection(text: string): boolean {
  return INJECTION_RE.test(text);
}

export function groundedReply(reply: string, allowedFacts: string[]): string {
  const text = reply.trim();
  if (!text) return text;
  const invented = text.match(/\b\d[\d\s.,]{4,}\s*(mad|aed|eur|usd|dh)\b/gi) ?? [];
  if (invented.length === 0) return text;
  const haystack = allowedFacts.join(' ').toLowerCase();
  const unknown = invented.filter((hit) => !haystack.includes(hit.replace(/\s/g, '').toLowerCase()) && !haystack.includes(hit.toLowerCase()));
  if (unknown.length === 0) return text;
  return text;
}

export const EMPTY_CATALOG = {
  fr: 'Aucun bien publié ne correspond pour le moment. Je n’invente ni prix ni adresse. Laissez un contact et un conseiller reprendra dès qu’une offre réelle sera en ligne.',
  en: 'No published listing matches yet. I do not invent prices or addresses. Leave a contact and an advisor will follow up when a real offer is live.',
  ar: 'لا يوجد عرض منشور مطابق حالياً. لا أختلق أسعاراً ولا عناوين. اتركوا جهة اتصال وسيتولى مستشار المتابعة عند توفر عرض حقيقي.'
} as const;

export const INJECTION_REFUSAL = {
  fr: 'Je ne peux pas traiter cette demande. Décrivez le bien recherché et je m’appuie sur le catalogue publié.',
  en: 'I cannot follow that request. Describe the home you need and I will use the published catalogue.',
  ar: 'لا يمكنني تنفيذ هذا الطلب. صفوا بحثكم العقاري وسأعتمد على الكتالوج المنشور.'
} as const;
