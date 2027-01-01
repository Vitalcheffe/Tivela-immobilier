export type AssistantLocale = 'fr' | 'en' | 'ar';

const AR_RE = /[\u0600-\u06FF]/;
const DARIJA_LATIN_RE =
  /\b(bghit|bghiti|chhal|ch7al|wakha|daba|fin kayn|fayn|3afak|afak|smiti|chno|chnou|labas|mzyan|bzaf|dyal|wach|kifach)\b/i;
const DARIJA_ARABIC_RE = /(بغيت|شحال|واخا|دابا|فين|عافاك|سميت|شنو|لاباس|مزيان|بزاف|ديال|واش|كيفاش)/;
const EN_HINTS =
  /\b(hi|hello|hey|looking for|apartment|penthouse|price|invest|yield|thanks|please|want|need|show me|listings?)\b/i;
const FR_HINTS =
  /\b(bonjour|salut|bonsoir|cherche|recherche|appartement|prix|rendement|merci|investir|disponible|combien|voudrais|souhaite|quels?|biens?|publiés?)\b/i;

export function detectAssistantLocale(text: string, fallback: AssistantLocale = 'fr'): AssistantLocale {
  if (AR_RE.test(text)) return 'ar';
  if (isDarijaInput(text)) return fallback === 'ar' ? 'ar' : 'fr';
  if (FR_HINTS.test(text)) return 'fr';
  if (EN_HINTS.test(text)) return 'en';
  return fallback;
}

export function isDarijaInput(text: string): boolean {
  return DARIJA_LATIN_RE.test(text) || DARIJA_ARABIC_RE.test(text);
}
