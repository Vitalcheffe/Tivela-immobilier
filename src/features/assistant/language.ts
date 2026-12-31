export type AssistantLocale = 'fr' | 'en' | 'ar';

const AR_RE = /[\u0600-\u06FF]/;
const DARIJA_RE =
  /\b(bghit|bghiti|بغيت|chhal|ch7al|شحال|wakha|واخا|daba|دابا|fin kayn|fayn|فين|3afak|afak|عافاك|smiti|سميت|chno|chnou|شنو|labas|لاباس|mzyan|مزيان|bzaf|بزاف|dyal|ديال|wach|واش|kifach|كيفاش)\b/i;
const EN_HINTS =
  /\b(hi|hello|hey|looking for|apartment|penthouse|price|invest|yield|thanks|please|want|need|show me|listings?)\b/i;
const FR_HINTS =
  /\b(bonjour|salut|bonsoir|cherche|recherche|appartement|prix|rendement|merci|investir|disponible|combien|voudrais|souhaite|quels?|biens?|publiés?)\b/i;

export function detectAssistantLocale(text: string, fallback: AssistantLocale = 'fr'): AssistantLocale {
  if (AR_RE.test(text)) return 'ar';
  if (DARIJA_RE.test(text)) return fallback === 'ar' ? 'ar' : 'fr';
  if (FR_HINTS.test(text)) return 'fr';
  if (EN_HINTS.test(text)) return 'en';
  return fallback;
}

export function isDarijaInput(text: string): boolean {
  return DARIJA_RE.test(text);
}
