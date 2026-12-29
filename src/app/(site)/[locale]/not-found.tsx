import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';

export default function LocaleNotFound() {
  const t = useTranslations('notFound');
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-6">
      <div className="max-w-md text-center">
        <p className="font-display text-6xl text-limestone/25 mb-6">404</p>
        <p className="font-display text-2xl leading-snug text-alabaster">{t('title')}</p>
        <Link href="/" className="btn-primary mt-8">
          {t('cta')}
        </Link>
      </div>
    </div>
  );
}
