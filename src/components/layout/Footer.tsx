import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { SITE } from '@/lib/constants';

export function Footer() {
  const t = useTranslations('footer');
  const nav = useTranslations('nav');

  return (
    <footer className="bg-charcoal border-t border-limestone/10">
      <div className="max-w-editorial mx-auto px-5 md:px-8 py-14 md:py-20">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3.5">
              <svg width="38" height="38" viewBox="0 0 64 64" aria-hidden="true">
                <rect width="64" height="64" rx="7" className="fill-obsidian" />
                <rect x="14" y="15" width="36" height="2.5" className="fill-brass" />
                <rect x="30.75" y="15" width="2.5" height="30" className="fill-brass" />
                <rect x="26" y="49" width="12" height="2.5" className="fill-brass-deep" opacity="0.55" />
              </svg>
              <div className="flex items-baseline gap-2.5">
                <span className="font-display text-[26px] tracking-[0.1em] text-alabaster">TIVELA</span>
                <span className="text-[9.5px] uppercase tracking-luxe text-brass">Immobilier</span>
              </div>
            </div>
            <p className="mt-5 text-sm text-slate max-w-sm leading-relaxed">{t('tagline')}</p>
            <p className="mt-6 text-[11px] leading-relaxed text-slate/70 max-w-md">{t('disclaimer')}</p>
          </div>

          <div>
            <p className="eyebrow text-slate mb-5">{t('nav')}</p>
            <ul className="space-y-3">
              <li><Link className="link-quiet text-sm text-alabaster/80" href="/">{nav('home')}</Link></li>
              <li><Link className="link-quiet text-sm text-alabaster/80" href="/collection">{nav('collection')}</Link></li>
              <li><Link className="link-quiet text-sm text-alabaster/80" href="/marche">{nav('market')}</Link></li>
              <li><Link className="link-quiet text-sm text-alabaster/80" href="/studio">{nav('studio')}</Link></li>
              <li><Link className="link-quiet text-sm text-alabaster/80" href="/contact">{nav('contact')}</Link></li>
            </ul>
          </div>

          <div>
            <p className="eyebrow text-slate mb-5">{t('cities')}</p>
            <ul className="space-y-3 text-sm text-alabaster/80">
              <li>Casablanca — Anfa · Bouskoura · Dar Bouazza</li>
              <li>Marrakech — Palmeraie · Hivernage</li>
              <li>Tanger — Malabata</li>
              <li>Dubaï — Palm · Downtown · Hills · Marina · Creek</li>
            </ul>
            {SITE.contactEmail ? (
              <a href={`mailto:${SITE.contactEmail}`} className="link-quiet mt-6 inline-block text-sm text-brass">
                {SITE.contactEmail}
              </a>
            ) : null}
          </div>
        </div>

        <div className="mt-14 pt-6 border-t border-limestone/10 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-[11px] text-slate">© {new Date().getFullYear()} Tivela Immobilier — {t('rights')}</p>
          <div className="flex items-center gap-5">
            <span className="text-[10.5px] uppercase tracking-[0.2em] text-slate/50">FR · EN · <span className="tracking-normal">العربية</span></span>
            <span className="w-1 h-1 rounded-full bg-brass/40" />
            <p className="text-[11px] text-slate/60">Casablanca ↔ Dubaï</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
