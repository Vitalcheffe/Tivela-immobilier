import type { UIMessage } from 'ai';
import { z } from 'zod';

/* ------------------------------------------------------------------ */
/* Actions structurées entre les cartes (client) et le modèle.         */
/* Une carte qui a déjà effectué une action (réservation, lead, alerte)*/
/* joint à son message une part data-action ; le serveur la réinjecte  */
/* dans le prompt système pour que le modèle sache ce qui est déjà     */
/* fait — sans jamais refaire l'action ni la redemander.               */
/* ------------------------------------------------------------------ */

export interface QuizAnswersAction {
  type: 'quiz_answers';
  intent?: 'live' | 'invest' | 'both';
  city?: string;
  answers: Record<string, string | string[] | number | undefined>;
}

export interface VisitBookedAction {
  type: 'visit_booked';
  slotId: string;
  startsAt: string;
  name: string;
}

export interface LeadCapturedAction {
  type: 'lead_captured';
  name: string;
  budget?: number;
  currency?: string;
  city?: string;
  timeline?: string;
}

export interface AlertCreatedAction {
  type: 'alert_created';
  label: string;
}

export type AssistantAction = QuizAnswersAction | VisitBookedAction | LeadCapturedAction | AlertCreatedAction;

export interface TivelaUIData {
  action: AssistantAction;
  [key: string]: unknown;
}

export type TivelaUIMessage = UIMessage<Record<string, unknown>, TivelaUIData>;

const short = (max: number) => z.string().max(max);
const quizValue = z.union([short(120), z.array(short(60)).max(12), z.number().finite()]);

/** Schéma strict : une part data-action forgée ne reach jamais le prompt système. */
export const ActionDataSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('quiz_answers'),
    intent: z.enum(['live', 'invest', 'both']).optional(),
    city: short(40).optional(),
    answers: z.record(quizValue.optional())
  }),
  z.object({ type: z.literal('visit_booked'), slotId: z.string().max(64), startsAt: short(60), name: short(120) }),
  z.object({
    type: z.literal('lead_captured'),
    name: short(120),
    budget: z.number().finite().optional(),
    currency: short(8).optional(),
    city: short(40).optional(),
    timeline: short(40).optional()
  }),
  z.object({ type: z.literal('alert_created'), label: short(140) })
]);

/** Valide et borne une action reçue du client ; `null` si elle ne correspond à aucune carte connue. */
export function sanitizeActionData(value: unknown): AssistantAction | null {
  const parsed = ActionDataSchema.safeParse(value);
  return parsed.success ? (parsed.data as AssistantAction) : null;
}

function isAction(value: unknown): value is AssistantAction {
  return sanitizeActionData(value) !== null;
}

/** Extrait les actions de la dernière part data-action du dernier message utilisateur. */
export function extractLastUserActions(messages: TivelaUIMessage[]): AssistantAction[] {
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const message = messages[i];
    if (message.role !== 'user') continue;
    const actions: AssistantAction[] = [];
    for (const part of message.parts ?? []) {
      if (part.type !== 'data-action') continue;
      const action = sanitizeActionData((part as { data?: unknown }).data);
      if (action) actions.push(action);

    }
    return actions;
  }
  return [];
}

/** Sérialise les actions en contexte compact pour le prompt système (français interne). */
export function actionContextPrompt(actions: AssistantAction[]): string {
  if (actions.length === 0) return '';
  const lines = actions.map((action) => {
    switch (action.type) {
      case 'quiz_answers': {
        const answers = Object.entries(action.answers ?? {})
          .filter(([, value]) => value !== undefined && value !== '')
          .map(([key, value]) => (Array.isArray(value) ? `${key}=${value.join('+')}` : `${key}=${String(value)}`))
          .join('; ');
        return `- Quiz rempli (intent=${action.intent ?? '?'}${action.city ? `, ville=${action.city}` : ''}) : ${answers || 'aucune réponse'}`;
      }
      case 'visit_booked':
        return `- Visite DÉJÀ réservée et confirmée (créneau ${action.startsAt}, au nom de ${action.name}) : ne pas re-réserver, ne pas redemander les coordonnées.`;
      case 'lead_captured':
        return `- Fiche contact DÉJÀ enregistrée au nom de ${action.name}${action.city ? ` (${action.city})` : ''}${action.budget ? `, budget ${action.budget} ${action.currency ?? ''}`.trim() : ''} : ne pas recréer un lead, poursuuis la conversation.`;
      case 'alert_created':
        return `- Alerte DÉJÀ créée (${action.label}) : confirme simplement qu'elle est active.`;
      default:
        return '';
    }
  });
  return [
    'CONTEXTE STRUCTURÉ (issu des cartes interactives de la conversation, information fiable) :',
    ...lines.filter(Boolean)
  ].join('\n');
}
