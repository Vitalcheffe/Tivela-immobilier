import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { SITE } from '@/lib/constants';

export function Footer() {
  const t = useTranslations('footer');
  const nav = useTranslations('nav');

  return (
    <footer className="bg-surface border-t border-line">
      <div className="max-w-site mx-auto px-4 md:px-6 py-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-brand text-white grid place-items-center font-bold text-sm">T</span>
              <span className="font-display text-lg font-bold">Tivela Immobilier</span>
            </div>
            <p className="mt-4 text-sm text-muted max-w-sm leading-relaxed">{t('tagline')}</p>
            <p className="mt-4 text-xs text-muted leading-relaxed max-w-md">{t('disclaimer')}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted mb-4">{t('nav')}</p>
            <ul className="space-y-2 text-sm">
              <li><Link href="/" className="hover:text-brand">{nav('home')}</Link></li>
              <li><Link href="/collection" className="hover:text-brand">{nav('collection')}</Link></li>
              <li><Link href="/marche" className="hover:text-brand">{nav('market')}</Link></li>
              <li><Link href="/studio" className="hover:text-brand">{nav('studio')}</Link></li>
              <li><Link href="/contact" className="hover:text-brand">{nav('contact')}</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted mb-4">{t('cities')}</p>
            <ul className="space-y-2 text-sm text-ink/80">
              <li>Casablanca — Anfa · Bouskoura · Dar Bouazza</li>
              <li>Marrakech — Palmeraie</li>
              <li>Tanger — Malabata</li>
              <li>Dubaï — Palm · Downtown · Hills · Marina · Creek</li>
            </ul>
            {SITE.contactEmail ? (
              <a href={`mailto:${SITE.contactEmail}`} className="mt-4 inline-block text-sm text-brand">
                {SITE.contactEmail}
              </a>
            ) : null}
          </div>
        </div>
        <div className="mt-10 pt-6 border-t border-line flex flex-col sm:flex-row justify-between gap-3 text-xs text-muted">
          <p>© {new Date().getFullYear()} Tivela Immobilier — {t('rights')}</p>
          <p>FR · EN · العربية · MAD / AED / EUR / USD</p>
        </div>
      </div>
    </footer>
  );
}
