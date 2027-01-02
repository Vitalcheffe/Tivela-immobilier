import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { SITE } from '@/lib/constants';
import { TivelaLogo } from '@/components/brand/TivelaLogo';

export function Footer() {
  const t = useTranslations('footer');
  const nav = useTranslations('nav');
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const copy = {
    fr: {
      tagline: 'Marché immobilier Maroc ↔ Émirats Arabes Unis.',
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
      offMarket: 'Off-Market NDA',
      memo: "Mémo d'Investissement",
      guides: 'Guides & Dossiers',
      profiles: 'Espaces par profil',
      profileLinks: [
        { href: '/pour-agences', label: 'Pour Agences' },
        { href: '/pour-agents', label: 'Pour Agents' },
        { href: '/pour-proprietaires', label: 'Pour Propriétaires' },
        { href: '/pour-promoteurs', label: 'Pour Promoteurs' },
        { href: '/pour-acheteurs', label: 'Pour Acheteurs' }
      ]
    },
    en: {
      tagline: 'Property market Morocco ↔ United Arab Emirates.',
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
      offMarket: 'Off-Market NDA',
      memo: 'Investment Memo',
      guides: 'Guides & Resources',
      profiles: 'By Profile',
      profileLinks: [
        { href: '/pour-agences', label: 'For agencies' },
        { href: '/pour-agents', label: 'For agents' },
        { href: '/pour-proprietaires', label: 'For owners' },
        { href: '/pour-promoteurs', label: 'For developers' },
        { href: '/pour-acheteurs', label: 'For buyers' }
      ]
    },
    ar: {
      tagline: 'سوق عقاري المغرب ↔ الإمارات العربية المتحدة.',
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
      offMarket: 'خارج السوق · اتفاقية سرية',
      memo: 'مذكرة الاستثمار',
      guides: 'الأدلة والملفات',
      profiles: 'حسب ملفك',
      profileLinks: [
        { href: '/pour-agences', label: 'للوكالات' },
        { href: '/pour-agents', label: 'للوكلاء' },
        { href: '/pour-proprietaires', label: 'للملّاك' },
        { href: '/pour-promoteurs', label: 'للمطوّرين' },
        { href: '/pour-acheteurs', label: 'للمشترين' }
      ]
    }
  }[locale];

  return (
    <footer className="mt-8 px-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] md:px-8 md:pb-8">
      <div className="mx-auto max-w-[1180px] rounded-[32px] bg-white px-6 py-10 shadow-card md:px-10">
        <div className="grid gap-10 md:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3 text-ink">
              <TivelaLogo variant="lockup" size="sm" theme="light" />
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
              <li><Link prefetch={false} href="/collection" className="inline-flex min-h-11 items-center hover:text-ink">{nav('explore')}</Link></li>
              <li><Link prefetch={false} href="/programmes" className="inline-flex min-h-11 items-center hover:text-ink">{nav('programmes')}</Link></li>
              <li><Link prefetch={false} href="/carte" className="inline-flex min-h-11 items-center hover:text-ink">{nav('mapPrices')}</Link></li>
              <li><Link prefetch={false} href="/simulateur" className="inline-flex min-h-11 items-center hover:text-ink">{nav('simulator')}</Link></li>
              <li><Link prefetch={false} href="/estimation" className="inline-flex min-h-11 items-center hover:text-ink">{locale === 'en' ? 'Estimate' : locale === 'ar' ? 'تقدير' : 'Estimation'}</Link></li>
              <li><Link prefetch={false} href="/match" className="inline-flex min-h-11 items-center hover:text-ink">{locale === 'ar' ? 'ماتش' : 'Match'}</Link></li>
              <li><Link prefetch={false} href="/marche/comparer" className="inline-flex min-h-11 items-center hover:text-ink">{locale === 'en' ? 'Compare zones' : locale === 'ar' ? 'مقارنة المناطق' : 'Comparer les zones'}</Link></li>
              <li><Link prefetch={false} href={locale === 'en' ? '/invest' : '/investir'} className="inline-flex min-h-11 items-center hover:text-ink">{locale === 'en' ? 'Invest index' : locale === 'ar' ? 'فهرس الاستثمار' : 'Index investir'}</Link></li>
              <li><Link prefetch={false} href="/investir" className="inline-flex min-h-11 items-center hover:text-ink">{locale === 'en' ? 'Investor calculator' : locale === 'ar' ? 'حاسبة المستثمر' : 'Calculateur investisseur'}</Link></li>
              <li><Link prefetch={false} href="/rapport-marche" className="inline-flex min-h-11 items-center hover:text-ink">{locale === 'en' ? 'Monthly report' : locale === 'ar' ? 'التقرير الشهري' : 'Rapport mensuel'}</Link></li>
              <li><Link prefetch={false} href="/vendre-express" className="inline-flex min-h-11 items-center hover:text-ink">{nav('sellExpress')}</Link></li>
              <li><Link prefetch={false} href="/tarifs" className="inline-flex min-h-11 items-center hover:text-ink">{nav('pricing')}</Link></li>
              <li><Link prefetch={false} href="/workspace" className="inline-flex min-h-11 items-center hover:text-ink">{copy.workspace}</Link></li>
              <li><Link prefetch={false} href="/studio" className="inline-flex min-h-11 items-center hover:text-ink">{copy.studio}</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold">{copy.customers}</p>
            <ul className="mt-4 space-y-2 text-sm text-muted">
              <li><Link prefetch={false} href="/collection" className="inline-flex min-h-11 items-center hover:text-ink">{copy.buyers}</Link></li>
              <li><Link prefetch={false} href="/sell" className="inline-flex min-h-11 items-center hover:text-ink">{copy.sellers}</Link></li>
              <li><Link prefetch={false} href="/workspace?role=agent" className="inline-flex min-h-11 items-center hover:text-ink">{copy.agents}</Link></li>
              <li><Link prefetch={false} href="/agences" className="inline-flex min-h-11 items-center hover:text-ink">{nav('agencies')}</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold">{copy.company}</p>
            <ul className="mt-4 space-y-2 text-sm text-muted">
              <li><Link prefetch={false} href="/marche" className="inline-flex min-h-11 items-center hover:text-ink">{copy.market}</Link></li>
              <li><Link prefetch={false} href="/guides" className="inline-flex min-h-11 items-center hover:text-ink">{copy.guides}</Link></li>
              <li><Link prefetch={false} href="/memo" className="inline-flex min-h-11 items-center hover:text-ink">{copy.memo}</Link></li>
              <li><Link prefetch={false} href="/off-market" className="inline-flex min-h-11 items-center hover:text-ink">{copy.offMarket}</Link></li>
              <li><Link prefetch={false} href="/carte" className="inline-flex min-h-11 items-center hover:text-ink">{nav('mapPrices')}</Link></li>
              <li><Link prefetch={false} href="/contact" className="inline-flex min-h-11 items-center hover:text-ink">{copy.contact}</Link></li>
              <li><Link prefetch={false} href="/a-propos" className="inline-flex min-h-11 items-center hover:text-ink">{locale === 'en' ? 'About' : locale === 'ar' ? 'عن تيڤيلا' : 'À propos'}</Link></li>
              <li><Link prefetch={false} href="/processus-achat" className="inline-flex min-h-11 items-center hover:text-ink">{locale === 'en' ? 'Buying process' : locale === 'ar' ? 'مسار الشراء' : 'Processus d’achat'}</Link></li>
              <li><Link prefetch={false} href="/profils/mre" className="inline-flex min-h-11 items-center hover:text-ink">MRE</Link></li>
              <li><Link prefetch={false} href="/diaspora" className="inline-flex min-h-11 items-center hover:text-ink">{locale === 'en' ? 'Buying from abroad' : locale === 'ar' ? 'الشراء من الخارج' : 'Acheter depuis l’étranger'}</Link></li>
              <li><Link prefetch={false} href="/profils/investisseur-etranger" className="inline-flex min-h-11 items-center hover:text-ink">{locale === 'en' ? 'Foreign buyers' : locale === 'ar' ? 'مشترون أجانب' : 'Investisseurs étrangers'}</Link></li>
              <li><Link prefetch={false} href="/mentions-legales" className="inline-flex min-h-11 items-center hover:text-ink">{locale === 'en' ? 'Legal notice' : locale === 'ar' ? 'إشارات قانونية' : 'Mentions légales'}</Link></li>
              <li><Link prefetch={false} href="/confidentialite" className="inline-flex min-h-11 items-center hover:text-ink">{locale === 'en' ? 'Privacy' : locale === 'ar' ? 'الخصوصية' : 'Confidentialité'}</Link></li>
              {SITE.contactEmail ? (
                <li><a href={`mailto:${SITE.contactEmail}`} className="inline-flex min-h-11 items-center hover:text-ink">{SITE.contactEmail}</a></li>
              ) : null}
            </ul>
          </div>
        </div>
        <nav className="mt-10 border-t border-[#E7E3DC] pt-8" aria-label={copy.profiles}>
          <p className="text-sm font-semibold text-[#111111]">{copy.profiles}</p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {copy.profileLinks.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  prefetch={false}
                  className="flex h-full items-center border border-[#E7E3DC] bg-[#FAF9F6] px-4 py-3 text-sm text-[#5C5852] transition hover:border-[#111111] hover:text-[#111111]"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-10 flex flex-col justify-between gap-3 border-t border-line pt-5 text-xs text-muted sm:flex-row">
          {/* L'année dépend du fuseau : le serveur peut être au 31/12 quand le
              client est déjà à l'année suivante — divergence assumée, d'où
              suppressHydrationWarning (cas d'usage prévu pour les dates). */}
          <p suppressHydrationWarning>© {new Date().getFullYear()} Tivela Immobilier — {t('rights')}</p>
          <p>FR · EN · العربية · MAD / AED / EUR / USD</p>
        </div>
      </div>
    </footer>
  );
}
