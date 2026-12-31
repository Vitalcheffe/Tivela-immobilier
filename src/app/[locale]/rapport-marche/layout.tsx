import { routing } from '@/i18n/routing';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default function RapportLayout({ children }: { children: React.ReactNode }) {
  return children;
}
