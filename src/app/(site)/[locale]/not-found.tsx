import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { EmptySearchScene } from '@/components/illustrations/Scenes';

export default function LocaleNotFound() {
  const t = useTranslations('notFound');
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-6">
      <div className="max-w-md rounded-[32px] bg-white p-8 text-center shadow-card">
        <EmptySearchScene className="mx-auto mb-4 w-56" />
        <p className="font-display text-2xl font-bold">{t('title')}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-primary">{t('cta')}</Link>
          <Link href="/marche" className="btn-secondary">Marché</Link>
        </div>
      </div>
    </div>
  );
}
