import type { UIMessage } from 'ai';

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

function isAction(value: unknown): value is AssistantAction {
  if (!value || typeof value !== 'object') return false;
  const type = (value as { type?: unknown }).type;
  return (
    type === 'quiz_answers' || type === 'visit_booked' || type === 'lead_captured' || type === 'alert_created'
  );
}

/** Extrait les actions de la dernière part data-action du dernier message utilisateur. */
export function extractLastUserActions(messages: TivelaUIMessage[]): AssistantAction[] {
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const message = messages[i];
    if (message.role !== 'user') continue;
    const actions: AssistantAction[] = [];
    for (const part of message.parts ?? []) {
      if (part.type === 'data-action' && isAction((part as { data?: unknown }).data)) {
        actions.push((part as { data: AssistantAction }).data);
      }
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
