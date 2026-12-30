import Link from 'next/link';
import '../styles/globals.css';

export const metadata = {
  title: '404 — Page introuvable · Tivela Immobilier'
};

export default function NotFound() {
  return (
    <html lang="fr" dir="ltr">
      <body className="bg-canvas text-ink antialiased">
        <div className="flex min-h-screen items-center justify-center px-6">
          <div className="max-w-md rounded-[32px] bg-white p-8 text-center shadow-card">
            <p className="font-display text-6xl tracking-tight">404</p>
            <h1 className="mt-4 font-display text-2xl font-semibold tracking-tight md:text-3xl">
              Cette adresse n&apos;existe pas — ou pas encore.
            </h1>
            <Link href="/fr" className="btn-primary mt-8">
              Retour à l&apos;accueil
            </Link>
          </div>
        </div>
      </body>
    </html>
  );
}
