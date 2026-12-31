import type { Metadata } from 'next';
import { routing } from '@/i18n/routing';
import { COPY } from '@/components/map/copy';
import type { CarteLocale } from '@/components/map/zones';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = (routing.locales.includes(locale as CarteLocale) ? locale : 'fr') as CarteLocale;
  return { title: COPY[loc].metaTitle };
}

export default function CarteLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-[100dvh]">{children}</div>;
}
