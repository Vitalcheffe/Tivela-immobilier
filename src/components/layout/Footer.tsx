import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { SITE } from '@/lib/constants';
import { TivelaMark } from '@/components/brand/TivelaLogo';

export function Footer() {
  const t = useTranslations('footer');
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const copy = {
    fr: {
      tagline: 'De la recherche immobilière à la croissance de portefeuille.',
      products: 'Produits',
      customers: 'Clients',
      company: 'Entreprise',
      collection: 'Collection privée',
      sell: 'Publier un bien',
      workspace: 'Workspace agence',
      studio: 'Studio IA',
      buyers: 'Acheteurs',
      sellers: 'Vendeurs',
      agents: 'Agents indépendants',
      agencies: 'Agences',
      market: 'Guides marché',
      contact: 'Contact',
      legal: 'Mentions',
      privacy: 'Confidentialité'
    },
    en: {
      tagline: 'From property search to portfolio growth.',
      products: 'Products',
      customers: 'Customers',
      company: 'Company',
      collection: 'Private collection',
      sell: 'List a property',
      workspace: 'Agency workspace',
      studio: 'AI Studio',
      buyers: 'Buyers',
      sellers: 'Sellers',
      agents: 'Independent agents',
      agencies: 'Agencies',
      market: 'Market guides',
      contact: 'Contact',
      legal: 'Legal',
      privacy: 'Privacy'
    },
    ar: {
      tagline: 'من البحث العقاري إلى نمو المحفظة.',
      products: 'المنتجات',
      customers: 'العملاء',
      company: 'الشركة',
      collection: 'المجموعة الخاصة',
      sell: 'نشر عقار',
      workspace: 'مساحة الوكالة',
      studio: 'استوديو الذكاء',
      buyers: 'المشترون',
      sellers: 'البائعون',
      agents: 'وكلاء مستقلون',
      agencies: 'الوكالات',
      market: 'أدلة السوق',
      contact: 'تواصل',
      legal: 'قانوني',
      privacy: 'الخصوصية'
    }
  }[locale];

  return (
    <footer className="mt-8 px-4 pb-8 md:px-8">
      <div className="mx-auto max-w-[1180px] rounded-[32px] bg-white px-6 py-10 shadow-card md:px-10">
        <div className="grid gap-10 md:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <TivelaMark className="h-8 w-8" />
              <span className="font-display text-xl font-semibold tracking-tight">Tivela</span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-6 text-muted">{copy.tagline}</p>
            <div className="mt-5 flex gap-2">
              {['X', 'IG', 'f'].map((label) => (
                <span key={label} className="grid h-9 w-9 place-items-center rounded-full border border-line text-[11px] font-semibold text-ink/70">
                  {label}
                </span>
              ))}
            </div>
            <p className="mt-5 max-w-sm text-xs leading-5 text-muted">{t('disclaimer')}</p>
          </div>
          <div>
            <p className="text-sm font-semibold">{copy.products}</p>
            <ul className="mt-4 space-y-2 text-sm text-muted">
              <li><Link href="/collection" className="hover:text-ink">{copy.collection}</Link></li>
              <li><Link href="/sell" className="hover:text-ink">{copy.sell}</Link></li>
              <li><Link href="/workspace" className="hover:text-ink">{copy.workspace}</Link></li>
              <li><Link href="/studio" className="hover:text-ink">{copy.studio}</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold">{copy.customers}</p>
            <ul className="mt-4 space-y-2 text-sm text-muted">
              <li><Link href="/collection" className="hover:text-ink">{copy.buyers}</Link></li>
              <li><Link href="/sell" className="hover:text-ink">{copy.sellers}</Link></li>
              <li><Link href="/workspace?role=agent" className="hover:text-ink">{copy.agents}</Link></li>
              <li><Link href="/agences" className="hover:text-ink">{copy.agencies}</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold">{copy.company}</p>
            <ul className="mt-4 space-y-2 text-sm text-muted">
              <li><Link href="/marche" className="hover:text-ink">{copy.market}</Link></li>
              <li><Link href="/carte" className="hover:text-ink">{locale === 'ar' ? 'خريطة الأسعار' : locale === 'en' ? 'Price map' : 'Carte des prix'}</Link></li>
              <li><Link href="/contact" className="hover:text-ink">{copy.contact}</Link></li>
              {SITE.contactEmail ? (
                <li><a href={`mailto:${SITE.contactEmail}`} className="hover:text-ink">{SITE.contactEmail}</a></li>
              ) : null}
            </ul>
          </div>
        </div>
        <div className="mt-10 flex flex-col justify-between gap-3 border-t border-line pt-5 text-xs text-muted sm:flex-row">
          <p>© {new Date().getFullYear()} Tivela Immobilier — {t('rights')}</p>
          <p>FR · EN · العربية · MAD / AED / EUR / USD</p>
        </div>
      </div>
    </footer>
  );
}
