import { z } from 'zod';

/* ------------------------------------------------------------------ */
/* Quiz acheteur génératif.                                            */
/* Le modèle compose 2 à 6 questions adaptées à la conversation ; ce   */
/* module valide et normalise sa sortie avant tout affichage (bornes   */
/* strictes : jamais plus de 6 questions, 6 options, textes courts).   */
/* ------------------------------------------------------------------ */

export const QUIZ_MAX_QUESTIONS = 6;
export const QUIZ_MAX_OPTIONS = 6;

export type QuizQuestionType = 'single' | 'multi' | 'number' | 'budget' | 'text';

const optionSchema = z.object({
  value: z.string().min(1).max(60),
  label: z.string().min(1).max(80),
  hint: z.string().max(90).optional()
});

export const quizQuestionSchema = z.object({
  id: z
    .string()
    .min(1)
    .max(40)
    .regex(/^[a-z0-9_-]+$/i, 'id: lettres, chiffres, - et _ seulement'),
  question: z.string().min(4).max(180),
  why: z.string().max(160).optional(),
  type: z.enum(['single', 'multi', 'number', 'budget', 'text']),
  options: z.array(optionSchema).min(1).max(QUIZ_MAX_OPTIONS).optional(),
  unit: z.string().max(16).optional(),
  min: z.number().finite().optional(),
  max: z.number().finite().optional(),
  placeholder: z.string().max(70).optional()
});

export const buyerQuizSchema = z.object({
  intent: z.enum(['live', 'invest', 'both']).optional(),
  city: z.string().max(40).optional(),
  summary: z.string().max(240).optional(),
  questions: z.array(quizQuestionSchema).min(2).max(QUIZ_MAX_QUESTIONS)
});

export type QuizQuestion = z.infer<typeof quizQuestionSchema>;
export type BuyerQuiz = z.infer<typeof buyerQuizSchema>;

export interface NormalizedQuizQuestion extends Omit<QuizQuestion, 'options'> {
  options?: { value: string; label: string; hint?: string }[];
}

export interface NormalizedBuyerQuiz {
  intent?: 'live' | 'invest' | 'both';
  city?: string;
  summary?: string;
  questions: NormalizedQuizQuestion[];
}

const trim = (value: string) => value.trim().replace(/\s+/g, ' ');

/**
 * Normalise la sortie du modèle : trims, ids uniques, options dédupliquées,
 * `options` exigé pour single/multi, bornes numériques cohérentes (min < max).
 * Renvoie null si, après nettoyage, il reste moins de 2 questions valides.
 */
export function normalizeBuyerQuiz(raw: unknown): NormalizedBuyerQuiz | null {
  const parsed = buyerQuizSchema.safeParse(raw);
  if (!parsed.success) return null;

  const seenIds = new Set<string>();
  const questions: NormalizedQuizQuestion[] = [];

  for (const question of parsed.data.questions) {
    const id = trim(question.id);
    if (!id || seenIds.has(id)) continue;
    seenIds.add(id);

    const needsOptions = question.type === 'single' || question.type === 'multi';
    let options: NormalizedQuizQuestion['options'];
    if (question.options?.length) {
      const seenValues = new Set<string>();
      options = [];
      for (const option of question.options) {
        const value = trim(option.value);
        const label = trim(option.label);
        if (!value || !label || seenValues.has(value)) continue;
        seenValues.add(value);
        options.push({ value, label, ...(option.hint ? { hint: trim(option.hint) } : {}) });
      }
    }
    if (needsOptions && (!options || options.length < 2)) continue;

    let min = typeof question.min === 'number' && Number.isFinite(question.min) ? question.min : undefined;
    let max = typeof question.max === 'number' && Number.isFinite(question.max) ? question.max : undefined;
    if (min != null && max != null && min > max) [min, max] = [max, min];

    questions.push({
      id,
      question: trim(question.question),
      why: question.why ? trim(question.why) : undefined,
      type: question.type,
      options: options?.length ? options : undefined,
      unit: question.unit ? trim(question.unit) : undefined,
      min,
      max,
      placeholder: question.placeholder ? trim(question.placeholder) : undefined
    });
  }

  if (questions.length < 2) return null;
  return {
    intent: parsed.data.intent,
    city: parsed.data.city ? trim(parsed.data.city) : undefined,
    summary: parsed.data.summary ? trim(parsed.data.summary) : undefined,
    questions
  };
}

/** Réponses du quiz → résumé texte lisible (injecté dans la conversation). */
export function quizAnswersToSummary(
  quiz: NormalizedBuyerQuiz,
  answers: Record<string, string | string[] | number | undefined>,
  locale: 'fr' | 'en' | 'ar'
): string {
  const labels =
    locale === 'ar'
      ? { prefix: 'إجاباتي', fallback: 'بدون إجابة' }
      : locale === 'en'
        ? { prefix: 'My answers', fallback: 'not answered' }
        : { prefix: 'Mes réponses', fallback: 'sans réponse' };
  const lines = quiz.questions.map((question) => {
    const answer = answers[question.id];
    const text =
      answer == null || answer === ''
        ? labels.fallback
        : Array.isArray(answer)
          ? answer.join(' + ')
          : String(answer);
    return `${question.question} → ${text}`;
  });
  return `${labels.prefix} :\n${lines.join('\n')}`;
}
