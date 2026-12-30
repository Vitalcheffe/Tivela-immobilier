import { routing } from '@/i18n/routing';

/**
 * Layout pass-through : la racine du document est fournie une seule fois par
 * src/app/[locale]/workspace/layout.tsx (BuyerDocumentShell — daylight #FAF9F6).
 * Un shell imbriqué supplémentaire provoquait un <html> dans le <body>
 * (DOM invalide) et un double montage du MetaPixel.
 */
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default function AgencyWorkspaceLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
