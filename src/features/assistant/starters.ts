import type { AdvisorPageContext } from './page-context';
import type { VisitorIntent } from '@/lib/visitor-intent';
import type { AssistantLocale } from './language';

export function starterChips(
  locale: AssistantLocale,
  page: AdvisorPageContext,
  intent: VisitorIntent | null
): string[] {
  const budget = intent ? `${intent.budget.toLocaleString(locale === 'ar' ? 'ar-MA-u-nu-latn' : locale === 'en' ? 'en-GB' : 'fr-FR')} ${intent.currency}` : null;
  const zone = page.zone || intent?.zone || intent?.maZone || intent?.aeZone;

  if (page.kind === 'lot' && page.lotCode) {
    return locale === 'en'
      ? [`Show lot ${page.lotCode}`, 'Payment plan in EUR', 'True cost of this lot']
      : locale === 'ar'
        ? [`اعرض الوحدة ${page.lotCode}`, 'جدول الدفع باليورو', 'الكلفة الحقيقية لهذه الوحدة']
        : [`Montrez le lot ${page.lotCode}`, 'Échéancier en EUR', 'Coût réel de ce lot'];
  }
  if (page.kind === 'programme' && page.programmeSlug) {
    return locale === 'en'
      ? ['Published lots', 'Payment plan', 'Book a video call']
      : locale === 'ar'
        ? ['الوحدات المنشورة', 'جدول الدفع', 'حجز مكالمة فيديو']
        : ['Lots publiés', 'Échéancier', 'Réserver une visio'];
  }
  if (page.kind === 'zone' && zone) {
    return locale === 'en'
      ? [`Median in ${zone}`, budget ? `What ${budget} buys here` : 'Compare with Dubai', 'True cost']
      : locale === 'ar'
        ? [`وسيط ${zone}`, budget ? `ماذا تشتري ${budget} هنا` : 'قارن مع دبي', 'الكلفة الحقيقية']
        : [`Médiane à ${zone}`, budget ? `Ce que ${budget} achète ici` : 'Comparer avec Dubaï', 'Coût réel'];
  }
  if (page.kind === 'golden-visa') {
    return locale === 'en'
      ? ['Published Golden Visa threshold', 'Does 2M AED qualify?', 'Speak to an advisor']
      : locale === 'ar'
        ? ['عتبة الإقامة الذهبية المنشورة', 'هل مليونا درهم تكفي؟', 'التحدث مع مستشار']
        : ['Seuil Golden Visa publié', '2 M AED suffisent-ils ?', 'Parler à un conseiller'];
  }
  if (page.kind === 'diaspora') {
    return locale === 'en'
      ? ['Remote buying steps', 'MRE credit rules', 'Checklist']
      : locale === 'ar'
        ? ['مراحل الشراء عن بعد', 'قواعد قرض مغاربة الخارج', 'قائمة التحقق']
        : ['Étapes d’achat à distance', 'Crédit MRE', 'Checklist'];
  }
  if (budget) {
    return locale === 'en'
      ? [`What ${budget} buys in Morocco vs UAE`, 'True cost', 'Remembered zone']
      : locale === 'ar'
        ? [`ماذا تشتري ${budget} في المغرب مقابل الإمارات`, 'الكلفة الحقيقية', 'المنطقة المحفوظة']
        : [`Ce que ${budget} achète au Maroc vs EAU`, 'Coût réel', 'Zone mémorisée'];
  }
  return locale === 'en'
    ? ['Published medians', 'True acquisition cost', 'Morocco vs UAE']
    : locale === 'ar'
      ? ['الوسطاء المنشورة', 'كلفة الاقتناء الحقيقية', 'المغرب مقابل الإمارات']
      : ['Médianes publiées', 'Coût d’acquisition réel', 'Maroc vs EAU'];
}
