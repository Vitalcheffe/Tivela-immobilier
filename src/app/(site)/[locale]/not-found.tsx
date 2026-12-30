import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { EmptySearchScene } from '@/components/illustrations/Scenes';

export default function LocaleNotFound() {
  const t = useTranslations('notFound');
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-6">
      <div className="max-w-md text-center">
        <EmptySearchScene className="w-56 mx-auto mb-4" />
        <p className="font-display text-2xl font-bold">{t('title')}</p>
        <Link href="/" className="btn-primary mt-8">{t('cta')}</Link>
      </div>
    </div>
  );
}
