import { routing } from '@/i18n/routing';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default function GoldenVisaLayout({ children }: { children: React.ReactNode }) {
  return children;
}
