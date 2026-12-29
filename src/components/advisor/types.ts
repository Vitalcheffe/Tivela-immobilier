export type AdvisorLocale = 'fr' | 'en' | 'ar';
export type AdvisorIntent = 'buy' | 'sell' | 'invest' | 'agency';
export type AdvisorRole = 'user' | 'assistant';

export interface AdvisorMessage {
  role: AdvisorRole;
  content: string;
}

export interface AdvisorVisitorContext {
  route?: string;
  budget?: number;
  intent?: AdvisorIntent;
}

export interface AdvisorLeadInput {
  name: string;
  whatsapp?: string;
  email?: string;
}

export interface AdvisorCard {
  kind: 'zone' | 'estimate' | 'yield' | 'city' | 'lead';
  title: string;
  eyebrow?: string;
  metrics: { label: string; value: string }[];
  footnote?: string;
}

export interface AdvisorLink {
  href: string;
  label: string;
}

export interface AdvisorResponse {
  reply: string;
  engine: 'deterministic' | 'llm';
  locale: AdvisorLocale;
  cards: AdvisorCard[];
  links: AdvisorLink[];
  offerLeadCapture: boolean;
  whatsappUrl?: string;
  saved?: boolean;
  leadId?: string | null;
}
