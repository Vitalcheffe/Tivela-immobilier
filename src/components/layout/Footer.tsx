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
      tagline: 'Deux marchés, une lecture : Maroc et Émirats Arabes Unis.',
      products: 'Produits',
      customers: 'Clients',
      company: 'Entreprise',
      collection: 'Collection',
      sell: 'Publier un bien',
      workspace: 'Espace',
      studio: 'Studio IA',
      buyers: 'Acheteurs',
      sellers: 'Vendeurs',
      agents: 'Agents indépendants',
      agencies: 'Agences',
      market: 'Guides marché',
      contact: 'Contact',
      offMarket: 'Off-market NDA',
      memo: "Mémo d'investissement",
      guides: 'Guides & dossiers',
      brand: 'Identité',
      profiles: 'Espaces par profil',
      morocco: 'Maroc',
      uae: 'Émirats',
      profileLinks: [
        { href: '/pour-agences', label: 'Pour agences' },
        { href: '/pour-agents', label: 'Pour agents' },
        { href: '/pour-proprietaires', label: 'Pour propriétaires' },
        { href: '/pour-promoteurs', label: 'Pour promoteurs' },
        { href: '/pour-acheteurs', label: 'Pour acheteurs' }
      ]
    },
    en: {
      tagline: 'Two markets, one reading: Morocco and the United Arab Emirates.',
      products: 'Products',
      customers: 'Customers',
      company: 'Company',
      collection: 'Collection',
      sell: 'List a property',
      workspace: 'Workspace',
      studio: 'AI Studio',
      buyers: 'Buyers',
      sellers: 'Sellers',
      agents: 'Independent agents',
      agencies: 'Agencies',
      market: 'Market guides',
      contact: 'Contact',
      offMarket: 'Off-market NDA',
      memo: 'Investment memo',
      guides: 'Guides & dossiers',
      brand: 'Identity',
      profiles: 'By profile',
      morocco: 'Morocco',
      uae: 'UAE',
      profileLinks: [
        { href: '/pour-agences', label: 'For agencies' },
        { href: '/pour-agents', label: 'For agents' },
        { href: '/pour-proprietaires', label: 'For owners' },
        { href: '/pour-promoteurs', label: 'For developers' },
        { href: '/pour-acheteurs', label: 'For buyers' }
      ]
    },
    ar: {
      tagline: 'سوقان وقراءة واحدة: المغرب والإمارات العربية المتحدة.',
      products: 'المنتجات',
      customers: 'العملاء',
      company: 'الشركة',
      collection: 'المجموعة',
      sell: 'نشر عقار',
      workspace: 'مساحة العمل',
      studio: 'استوديو الذكاء',
      buyers: 'المشترون',
      sellers: 'البائعون',
      agents: 'وكلاء مستقلون',
      agencies: 'الوكالات',
      market: 'أدلة السوق',
      contact: 'تواصل',
      offMarket: 'خارج السوق · سرية',
      memo: 'مذكرة الاستثمار',
      guides: 'الأدلة والملفات',
      brand: 'الهوية',
      profiles: 'حسب ملفك',
      morocco: 'المغرب',
      uae: 'الإمارات',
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
    <footer className="mt-8 px-4 pb-8 md:px-8">
      <div className="mx-auto max-w-[1240px] rounded-[32px] glass-strong px-6 py-10 md:px-10">
        <div className="grid gap-10 md:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div>
            <TivelaLogo variant="lockup" size="sm" theme="light" caption />
            <p className="mt-4 max-w-xs text-sm leading-6 text-muted">{copy.tagline}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="pill-sky">{copy.morocco}</span>
              <span className="pill-lilac">{copy.uae}</span>
            </div>
            <p className="mt-5 max-w-sm text-xs leading-5 text-muted">{t('disclaimer')}</p>
          </div>
          <div>
            <p className="text-sm font-semibold">{copy.products}</p>
            <ul className="mt-4 space-y-2 text-sm text-muted">
              <li><Link href="/collection" className="hover:text-ink">{nav('explore')}</Link></li>
              <li><Link href="/programmes" className="hover:text-ink">{nav('programmes')}</Link></li>
              <li><Link href="/carte" className="hover:text-ink">{nav('mapPrices')}</Link></li>
              <li><Link href="/simulateur" className="hover:text-ink">{nav('simulator')}</Link></li>
              <li><Link href="/match" className="hover:text-ink">Tivela Match</Link></li>
              <li><Link href="/vendre-express" className="hover:text-ink">{nav('sellExpress')}</Link></li>
              <li><Link href="/tarifs" className="hover:text-ink">{nav('pricing')}</Link></li>
              <li><Link href="/studio" className="hover:text-ink">{copy.studio}</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold">{copy.customers}</p>
            <ul className="mt-4 space-y-2 text-sm text-muted">
              <li><Link href="/pour-acheteurs" className="hover:text-ink">{copy.buyers}</Link></li>
              <li><Link href="/sell" className="hover:text-ink">{copy.sellers}</Link></li>
              <li><Link href="/pour-agents" className="hover:text-ink">{copy.agents}</Link></li>
              <li><Link href="/agences" className="hover:text-ink">{nav('agencies')}</Link></li>
              <li><Link href="/partenaires" className="hover:text-ink">{locale === 'en' ? 'Founding partners' : locale === 'ar' ? 'شركاء مؤسسون' : 'Partenaires fondateurs'}</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold">{copy.company}</p>
            <ul className="mt-4 space-y-2 text-sm text-muted">
              <li><Link href="/marche" className="hover:text-ink">{copy.market}</Link></li>
              <li><Link href="/guides" className="hover:text-ink">{copy.guides}</Link></li>
              <li><Link href="/memo" className="hover:text-ink">{copy.memo}</Link></li>
              <li><Link href="/off-market" className="hover:text-ink">{copy.offMarket}</Link></li>
              <li><Link href="/brand" className="hover:text-ink">{copy.brand}</Link></li>
              <li><Link href="/contact" className="hover:text-ink">{copy.contact}</Link></li>
              {SITE.contactEmail ? (
                <li><a href={`mailto:${SITE.contactEmail}`} className="hover:text-ink">{SITE.contactEmail}</a></li>
              ) : null}
            </ul>
          </div>
        </div>
        <nav className="mt-10 border-t border-line pt-8" aria-label={copy.profiles}>
          <p className="text-sm font-semibold">{copy.profiles}</p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {copy.profileLinks.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="flex h-full items-center rounded-[20px] bg-white/80 px-4 py-3 text-sm text-muted transition hover:text-ink"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-10 flex flex-col justify-between gap-3 border-t border-line pt-5 text-xs text-muted sm:flex-row">
          <p>© {new Date().getFullYear()} Tivela Immobilier — {t('rights')}</p>
          <p>FR · EN · العربية · MAD / AED / EUR / USD</p>
        </div>
      </div>
    </footer>
  );
}
