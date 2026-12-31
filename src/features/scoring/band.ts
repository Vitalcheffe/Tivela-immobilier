import { computeLeadScore, scoreBand, type LeadSignals } from '@/lib/lead-score';

export function deterministicLeadInsight(signals: LeadSignals, locale: 'fr' | 'en' | 'ar' = 'fr') {
  const score = computeLeadScore(signals);
  const band = scoreBand(score);
  const reasons: Record<typeof band, Record<typeof locale, string>> = {
    hot: {
      fr: 'Budget, contact et intention d’achat sont assez complets pour un rappel prioritaire.',
      en: 'Budget, contact and buying intent are complete enough for a priority callback.',
      ar: 'الميزانية وجهة الاتصال ونية الشراء كافية لمعاودة اتصال ذات أولوية.'
    },
    warm: {
      fr: 'Le projet est réel mais il manque encore le budget, le délai ou le financement.',
      en: 'The project is real, but budget, timing or financing is still missing.',
      ar: 'المشروع حقيقي لكن الميزانية أو الأجل أو التمويل ما زال ناقصاً.'
    },
    cold: {
      fr: 'Peu de signaux concrets : exploration, sans budget ni contact confirmé.',
      en: 'Few concrete signals: browsing, without a confirmed budget or contact.',
      ar: 'إشارات قليلة: تصفح دون ميزانية أو جهة اتصال مؤكدة.'
    }
  };
  const replies: Record<typeof band, Record<typeof locale, string>> = {
    hot: {
      fr: 'Bonjour, je suis votre conseiller Tivela. J’ai bien votre brief. Je vous propose deux créneaux de visite à partir des disponibilités publiées.',
      en: 'Hello, I am your Tivela advisor. I have your brief. I can offer two viewing slots from the published calendar.',
      ar: 'مرحباً، أنا مستشارك في تيڤيلا. وصلني ملخص طلبكم. أقترح موعدي زيارة من المواعيد المنشورة.'
    },
    warm: {
      fr: 'Bonjour, pour avancer je confirme votre budget, le délai d’achat et le mode de financement, puis je vous envoie uniquement les biens publiés correspondants.',
      en: 'Hello, to move forward I will confirm budget, timing and financing, then send only matching published listings.',
      ar: 'مرحباً، للمتابعة أؤكد الميزانية والأجل والتمويل ثم أرسل فقط العقارات المنشورة المطابقة.'
    },
    cold: {
      fr: 'Bonjour, dites-moi la ville, le budget et le délai envisagé. Je m’appuie uniquement sur le catalogue publié.',
      en: 'Hello, share the city, budget and timing. I only use the published catalogue.',
      ar: 'مرحباً، حددوا المدينة والميزانية والأجل. أعتمد فقط على الكتالوج المنشور.'
    }
  };
  return { score, band, reason: reasons[band][locale], suggestedReply: replies[band][locale] };
}
