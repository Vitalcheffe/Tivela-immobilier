import { RootNotFound } from '@/components/layout/RootNotFound';

export const metadata = {
  title: '404 — Tivela Immobilier',
  robots: { index: false, follow: false }
};

export default function NotFound() {
  return (
    <html lang="fr">
      <body className="bg-canvas text-ink antialiased">
        <RootNotFound />
      </body>
    </html>
  );
}
